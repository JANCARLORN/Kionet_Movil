import axios from "axios";


const api = axios.create({
    baseURL: import.meta.env.VITE_API_URL,
    headers: { "Content-Type": "application/json" },
    withCredentials: true,
})
export default api;





export const loginApi = async ({ employeenumber, password }) => {


    try {
        const res = await api.post('/movil/login/', {
            employeenumber, password
        }, { skipAuth: true })
        return { success: true, data: res.data }
    } catch (error) {
        return { success: false, message: "Error al iniciar sesión" }
    }
}

export const meApi = async() => {
    try {
        const res = await api.get("/movil/me/")
        return res.data
    } catch (error) {
        return {
            success: false,
            message: error?.response?.data?.error || "Error al obtener Los datos del Usuario"
        }
    }
}

export const logoutApi = async () => {
    try {
        await api.post("/movil/logout/", {}, { skipAuth: true });
    } catch (e) {
        console.error(e);
    }
};




export const getAsistenciaApi = async (params = {}) => {
    const res = await api.get("/movil/usuario/asistencias/", { params });
    return res.data;
};

export const crearAclaracionApi = async (idAsistencia, payload) => {
    // payload: { aclaracion: string, etiquetas: array/string }
    const res = await api.post(`/movil/asistencias/${idAsistencia}/aclaraciones/`, payload);
    return res.data;
};

export const getOrdenesTrabajoApi = async (params = {}) => {
    const res = await api.get("/movil/usuario/ots/", { params });
    return res.data
}

export const agregarEventoApi = async (id_ot, payload) => {
    try {
        const form = new FormData();

        // comunes
        if (payload.empresa != null) form.append("empresa", payload.empresa);
        if (payload.ot != null) form.append("ot", String(payload.ot));

        // entrada
        if (payload.hora_entrada != null) form.append("hora_entrada", payload.hora_entrada);
        if (payload.latitud_entrada != null) form.append("latitud_entrada", String(payload.latitud_entrada));
        if (payload.longitud_entrada != null) form.append("longitud_entrada", String(payload.longitud_entrada));
        if (payload.imagen) form.append("imagen", payload.imagen);

        // salida
        if (payload.hora_salida != null) form.append("hora_salida", payload.hora_salida);
        if (payload.latitud_salida != null) form.append("latitud_salida", String(payload.latitud_salida));
        if (payload.longitud_salida != null) form.append("longitud_salida", String(payload.longitud_salida));
        if (payload.imagen_salida) form.append("imagen_salida", payload.imagen_salida);

        const res = await api.post(`/movil/usuario/eventos/agregar/${id_ot}/`, form, {
            // IMPORTANTÍSIMO: sobrescribe el header JSON del api instance
            headers: { "Content-Type": "multipart/form-data" },
        });

        return { success: true, data: res.data };
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message:
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Error al registrar evento",
            raw: error.response?.data,
        };
    }
};

export const existeEventoApi = async (id_ot) => {
    const res = await api.get(`/movil/usuario/eventos/existe/${id_ot}/`);
    return res.data; // { exists: true/false, data?: {...} }
};


export const agregarAsistenciaApi = async (payload) => {
    try {
        const res = await api.post("/movil/usuario/asistencias/agregar/", payload)
        return { success: true, data: res.data }
    } catch (error) {
        console.error(error);
        return {
            success: false,
            message:
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Error al registrar evento",
            raw: error.response?.data,
        };
    }
}

export const getAsistenciaHoyApi = async () => {
    try {
        const res = await api.get("/movil/usuario/asistencias/hoy/")
        return { success: true, data: res.data }
    } catch (error) {
        return {
            success: false,
            message: error?.response?.data?.error || "Error al obtener asistencia de hoy"
        };
    }
}


export const getOrdenesIzajeApi = async () => {
    try {
        const res = await api.get("/movil/usuario/prestamos-izaje/")
        return res.data
    } catch (error) {
        return {
            success: false,
            message: error?.response?.data?.error || "Error al obtener Ordenes de Izaje"
        }
    }
}

export const AceptarPrestamoApi = async (id_prestamo, payload) => {
    try {
        const res = await api.post(`/movil/usuario/prestamos-izaje/${id_prestamo}/`, payload)
        return { success: true, data: res.data }
    } catch (error) {
        console.error(error)
        return {
            succes: false,
            message:
                error.response?.data?.message ||
                error.response?.data?.error ||
                "Error al registrar evento",
            raw: error.response?.data,
        }
    }

}

export const verificarEstatusApi = async (id_prestamo) => {
    const res = await api.get(`/movil/usuario/prestamos-izaje/estatus/${id_prestamo}/`);
    return res.data; // { exists: true/false, data?: {...} }
};
