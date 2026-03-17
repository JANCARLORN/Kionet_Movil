import React from "react";
import { useNavigate } from "react-router-dom";
import { Box, Card, Typography, IconButton, Grid, Chip } from "@mui/material";
import { useAuth } from "../context/AuthContext";
import { checadaPreferida, tienePermiso } from "../auth/Validaciones";

import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import LogoutIcon from "@mui/icons-material/Logout";
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import DescriptionIcon from '@mui/icons-material/Description';
import MailIcon from '@mui/icons-material/Mail';
import ConstructionIcon from '@mui/icons-material/Construction';
import LockIcon from '@mui/icons-material/Lock';


export default function MenuHomeMobile() {
  const navigate = useNavigate();
  const { logout, auth, loading } = useAuth();

  const checada = checadaPreferida(auth.usuario)

  const checadaItem = checada
    ? {
      label: checada === "OP" ? "Checada Operativa" : "Checada Administrativa",
      icon: <AccessTimeIcon />,
      to: checada === "OP" ? "/checadaoperativa" : "/checadaadministrativa",
      permiso: checada === "OP" ? "CHECADA_OP" : "CHECADA_ADMIN",
    }
    : null;

  const menuItems = [
    { label: "Asistencia", icon: <EventAvailableIcon />, to: "/asistencia" },


    ...(checadaItem ? [checadaItem] : []), { label: "Ordenes de\nTrabajo", icon: <DescriptionIcon />, to: "/ots", permiso: "OPERATIVO" },
    // { label: "Aclaraciones", icon: <MailIcon />, to: "/seguimiento" },
    { label: "Ordenes de\nIzaje", icon: <ConstructionIcon />, to: "/prestamos_izaje", permiso: "OPERATIVO" },
    // { label: "Generar Pin", icon: <LockIcon />, to: "/buzon" },

    { label: "Salir", icon: <LogoutIcon />, to: "/logout", danger: true },
  ];

  const itemsVisibles = menuItems.filter(
    (item) => !item.permiso || tienePermiso(auth.usuario, item.permiso)
  )


  const handleClick = (item) => {
    if (item.to === "/logout") {
      logout();
      navigate("/login");
      return;
    }
    navigate(item.to);
  };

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
      {/* marco tipo móvil */}
      <Box sx={{ width: "100%", maxWidth: 380 }}>
        {/* Header */}
        <Box
          sx={{
            position: "relative",
            bgcolor: "#3e3e3e",
            height: 170,

            borderTopLeftRadius: { xs: 0, sm: 18 },
            borderTopRightRadius: { xs: 0, sm: 18 },
            overflow: "hidden",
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
            label="Menú principal"
            size="small"
            sx={{
              mt: 2,
              bgcolor: "rgba(255,255,255,.14)",
              color: "#fff",
              fontWeight: 700,
              border: "1px solid rgba(255,255,255,.18)",
            }}
          />

          {/* Curva */}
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

        {/* Grid (SIEMPRE 2 columnas) */}
        <Box >
          <Grid container spacing={2}>
            {itemsVisibles.map((item, idx) => (
              <Grid
                key={idx}
                // ✅ 2 columnas SIEMPRE (6/12)
                size={{ xs: 6, sm: 6, md: 6, lg: 6, xl: 6 }}
              >
                <Card
                  onClick={() => handleClick(item)}
                  sx={{
                    cursor: "pointer",
                    borderRadius: 3,
                    height: 160, // ✅ todos iguales
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    border: "1px solid #e6e6e6",
                    boxShadow: "none",
                    bgcolor: item.danger ? "#C62828" : "#fff",
                    transition: "transform .12s ease",
                    "&:active": { transform: "scale(0.98)" },
                  }}
                >
                  <Box sx={{ textAlign: "center", px: 1 }}>
                    <IconButton
                      disableRipple
                      sx={{
                        mb: 1,
                        color: item.danger ? "#fff" : "#4a4a4a",
                        "& svg": { fontSize: 50 },
                      }}
                    >
                      {item.icon}
                    </IconButton>

                    <Typography
                      sx={{
                        whiteSpace: "pre-line",
                        fontWeight: 600,
                        fontSize: 14,
                        color: item.danger ? "#fff" : "#4a4a4a",
                        lineHeight: 1.2,
                      }}
                    >
                      {item.label}
                    </Typography>
                  </Box>
                </Card>
              </Grid>
            ))}


          </Grid>


        </Box>
      </Box>
    </Box>
  );
}
