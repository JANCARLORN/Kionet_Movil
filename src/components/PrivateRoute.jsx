import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { CircularProgress, Backdrop } from "@mui/material";
import { tienePermiso } from "../auth/Validaciones";

export default function PrivateRoute({ permiso, children }) {
  const { isAuthenticated, loading, auth } = useAuth();

  if (loading) {
    return (
      <>
        {children}
        <Backdrop
          open
          sx={{
            zIndex: (theme) => theme.zIndex.modal + 1,
            color: "#fff",
            backgroundColor: "rgba(0, 0, 0, 0.8)",
          }}
        >
          <CircularProgress sx={{ color: "#dc2626" }} />
        </Backdrop>
      </>
    );
  }

  // 2️⃣ Si no está autenticado
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 3️⃣ Si la ruta requiere permiso y NO lo tiene
  if (permiso && !tienePermiso(auth.usuario, permiso)) {
    return <Navigate to="/403" replace />;
  }

  // 4️⃣ Todo OK
  return children;
}