import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  TextField,
  IconButton,
  InputAdornment,
  Box,
  Card,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Divider
} from "@mui/material";

import Visibility from "@mui/icons-material/Visibility";
import VisibilityOff from "@mui/icons-material/VisibilityOff";
import LockRoundedIcon from "@mui/icons-material/LockRounded";

import logo from "../assets/logo.png";
import { loginApi } from "../services/api";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  const [employeenumber, setEmployeeNumber] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const fetchlogin = async (e) => {
    e.preventDefault();

    setError("");
    const emp = String(employeenumber ?? "").trim();
    const pass = String(password ?? "").trim();

    if (!emp) return setError("Ingresa tu número de empleado.");
    if (!pass) return setError("Ingresa tu contraseña.");

    setLoading(true);
    try {
      const res = await loginApi({ employeenumber: emp, password: pass });

      if (res.success) {
        login({
          token: res.data.access,
          usuario: res.data.usuario,
        });

        navigate("/menu");
      } else {
        setError(res.message || "Credenciales inválidas.");
      }
    } catch (e) {
      setError("Ocurrió un error inesperado.");
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box
      sx={{
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        px: 2,
        // Fondo más pro
        background:
          "radial-gradient(900px 480px at 10% 10%, rgba(198,40,40,.18), transparent 60%)," +
          "radial-gradient(900px 480px at 90% 0%, rgba(17,17,17,.20), transparent 55%)," +
          "linear-gradient(180deg, #f6f7f9 0%, #eef1f4 100%)",
      }}
    >
      <Card
        component="form"
        onSubmit={fetchlogin}
        sx={{
          width: 420,
          maxWidth: "100%",
          p: { xs: 3, sm: 4 },
          borderRadius: 4,
          border: "1px solid rgba(17,17,17,.08)",
          boxShadow: "0 18px 60px rgba(0,0,0,.10)",
          position: "relative",
          overflow: "hidden",
        }}
      >
        {/* Banda superior */}
        <Box
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 6,
            background: "linear-gradient(90deg, #C62828 0%, #111 65%, #C62828 130%)",
          }}
        />

        {/* Logo */}
        <Box sx={{ display: "flex", justifyContent: "center", mt: 1, mb: 2 }}>
          <Box
            sx={{
              width: "100%",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "column",
              gap: 1,
            }}
          >
            <img
              src={logo}
              alt="KIONET"
              style={{
                width: 300,
                maxWidth: "100%",
                height: "auto",
                objectFit: "contain",
              }}
            />

          </Box>
        </Box>

        <Divider sx={{ my: 2 }} />

        {/* Título */}
        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 1, mb: 1 }}>
          <LockRoundedIcon sx={{ color: "#C62828" }} />
          <Typography variant="h5" sx={{ fontWeight: 900, textAlign: "center" }}>
            Iniciar sesión
          </Typography>
        </Box>



        {error && (
          <Alert severity="error" sx={{ mb: 2, borderRadius: 2 }}>
            {error}
          </Alert>
        )}

        <TextField
          fullWidth
          label="ID de empleado"
          value={employeenumber}
          onChange={(e) => setEmployeeNumber(e.target.value)}
          margin="normal"
          disabled={loading}
          autoFocus
          inputMode="numeric"
          name="fake-user"
          autoComplete="new-password"
          sx={{
            "& .MuiOutlinedInput-root": { borderRadius: 3 },
          }}
        />

        <TextField
          fullWidth
          type={showPassword ? "text" : "password"}
          label="Contraseña"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          margin="normal"
          disabled={loading}
          autoComplete="new-password"
          sx={{
            "& .MuiOutlinedInput-root": { borderRadius: 3 },
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton
                  onClick={() => setShowPassword(!showPassword)}
                  edge="end"
                  disabled={loading}
                  aria-label={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Button
          type="submit"
          fullWidth
          variant="contained"
          disabled={loading}
          sx={{
            mt: 2.2,
            height: 48,
            borderRadius: 3,
            fontWeight: 900,
            letterSpacing: 1,
            bgcolor: "#C62828",
            boxShadow: "0 10px 20px rgba(198,40,40,.20)",
            "&:hover": { bgcolor: "#B71C1C" },
          }}
        >
          {loading ? <CircularProgress size={24} color="inherit" /> : "INGRESAR"}
        </Button>

        {/* Footer mini */}
        <Typography
          sx={{
            mt: 2,
            textAlign: "center",
            fontSize: 12,
            color: "rgba(0,0,0,.50)",
          }}
        >
          KIONET • Seguridad y operaciones
        </Typography>
      </Card>
    </Box>
  );
}