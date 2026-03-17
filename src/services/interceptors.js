import api from "./api"

let isRefreshing = false;
let queue = [];

const processQueue = (error, token = null) => {
  queue.forEach((p) => (error ? p.reject(error) : p.resolve(token)));
  queue = [];
};

const refreshAccessToken = async () => {
    try{
        const res = await api.post('/movil/token/refresh/',{},{
            skipAuth: true, skipRefresh: true
        })
        return res.data.access;
    }catch(e){
        return { success: false, message: "Error al refrescar Token" }
    }
}



// REQUEST INTERCEPTOR
api.interceptors.request.use((config) => {

    if (config.skipAuth) return config;
    const token = localStorage.getItem("token"); // o donde lo guardes
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});


// RESPONSE INTERCEPTOR
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    
    if (!error.response) return Promise.reject(error);

    const original = error.config;

    // Evitar loops: si es login/refresh o si ya dijimos que no refresque
    if (original?.skipAuth || original?.skipRefresh) {
      return Promise.reject(error);
    }

    // Solo actuamos ante 401 (token expirado o inválido)
    if (error.response.status === 401 && !original._retry) {
      original._retry = true;

      // Si ya hay un refresh en progreso, encolamos este request
      if (isRefreshing) {
        const newToken = await new Promise((resolve, reject) => {
          queue.push({ resolve, reject });
        });
        original.headers.Authorization = `Bearer ${newToken}`;
        return api(original);
      }

      // Inicia refresh
      isRefreshing = true;
      try {
        const newAccess = await refreshAccessToken();

        // Guardar nuevo token
        localStorage.setItem("token", newAccess);

        // Desbloquear los requests en cola
        processQueue(null, newAccess);

        // Reintentar el request original
        original.headers.Authorization = `Bearer ${newAccess}`;
        return api(original);
      } catch (e) {
        // Falló refresh: cerrar sesión
        processQueue(e, null);
        localStorage.removeItem("token");
        localStorage.removeItem("usuario");
        return Promise.reject(e);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);
