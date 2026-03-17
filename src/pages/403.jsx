import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Typography, Button, Chip } from "@mui/material";
import LockIcon from "@mui/icons-material/Lock";

export default function Error403() {
  const navigate = useNavigate();

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f4f6f8",
        display: "flex",
        justifyContent: "center",
        alignItems: "flex-start",
        py: { xs: 0, sm: 3 },
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 380 }}>
        
        {/* Header estilo KIONET */}
        <Box
          sx={{
            position: "relative",
            height: 170,
            px: 3,
            pt: 3,
            background: "linear-gradient(135deg, #111 0%, #656262 45%, #4c4949 120%)",
          }}
        >
          <Typography
            sx={{
              color: "#fff",
              fontWeight: 900,
              letterSpacing: 2,
              fontSize: 30,
              lineHeight: 1,
              mt: 1,
            }}
          >
            KIONET
          </Typography>

          <Chip
            label="Acceso restringido"
            size="small"
            sx={{
              mt: 2,
              bgcolor: "rgba(255,255,255,.14)",
              color: "#fff",
              fontWeight: 700,
              border: "1px solid rgba(255,255,255,.18)",
            }}
          />

          {/* Curva inferior */}
          <Box
            sx={{
              position: "absolute",
              bottom: -1,
              left: 0,
              width: "100%",
              height: 50,
              bgcolor: "#f4f6f8",
              borderTopLeftRadius: "100% 40px",
              borderTopRightRadius: "100% 40px",
            }}
          />
        </Box>

        {/* Contenido */}
        <Box
          sx={{
            mt: 6,
            textAlign: "center",
            px: 3,
          }}
        >
          <LockIcon sx={{ fontSize: 80, color: "#C62828", mb: 2 }} />

          <Typography
            variant="h4"
            sx={{ fontWeight: 800, mb: 1 }}
          >
            403
          </Typography>

          <Typography
            sx={{
              color: "#666",
              mb: 4,
              fontSize: 15,
            }}
          >
            No tienes permiso para acceder a esta sección.
          </Typography>

          <Button
            variant="contained"
            sx={{
              bgcolor: "#C62828",
              px: 4,
              fontWeight: 600,
              "&:hover": { bgcolor: "#B71C1C" },
            }}
            onClick={() => navigate("/menu")}
          >
            Volver al menú
          </Button>
        </Box>
      </Box>
    </Box>
  );
}