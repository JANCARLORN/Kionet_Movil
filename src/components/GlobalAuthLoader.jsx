import { Backdrop, CircularProgress } from "@mui/material";
import { useAuth } from "./context/AuthContext"; // ajusta la ruta

export default function GlobalAuthLoader() {
  const { loading } = useAuth();

  return (
    <Backdrop
      open={loading}
      sx={{
        zIndex: (theme) => theme.zIndex.modal + 10,
        color: "#fff",
        backgroundColor: "rgba(0, 0, 0, 0.5)", // ajusta aquí
        backdropFilter: "blur(4px)",          // opcional
      }}
    >
      <CircularProgress sx={{ color: "#dc2626" }} />
    </Backdrop>
  );
}