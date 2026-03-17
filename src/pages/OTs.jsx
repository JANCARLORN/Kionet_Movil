import React, { useEffect, useMemo, useState } from "react";
import {
  Box,
  Card,
  Typography,
  IconButton,
  Paper,
  Chip,
  Tabs,
  Tab,
  Backdrop,
  CircularProgress,
  Divider,
  Grid
} from "@mui/material";

import HomeIcon from "@mui/icons-material/Home";
import BuildIcon from "@mui/icons-material/Build";
import ScheduleIcon from "@mui/icons-material/Schedule";

import { useNavigate } from "react-router-dom";

import Header from "../components/Header";
import { getOrdenesTrabajoApi } from "../services/api";


export default function Ots() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([]); 
  const [tab, setTab] = useState("Proceso"); 


  const fetchOTs = async () => {
    setLoading(true);
    try {
     
      const resp = await getOrdenesTrabajoApi();
      
      
      setData(resp.data || []);
    } catch (e) {
      console.error("Error al cargar OTs:", e);
      setData([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOTs();
  }, []);

  // ✅ filtra solo Proceso + Programada y por tab seleccionado
  const filtered = useMemo(() => {
    const allowed = new Set(["Proceso", "Programada"]);
    return (data || [])
      .filter((ot) => allowed.has(ot.estatus))
      .filter((ot) => ot.estatus === tab)
      .sort((a, b) => new Date(parseDate(a.fecha_programada)) - new Date(parseDate(b.fecha_programada)));
  }, [data, tab]);

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#f4f6f8",
        display: "flex",
        justifyContent: "center",
        py: 2,
        px: 2,
      }}
    >
      <Box sx={{ width: "100%", maxWidth: 420 }}>
        {/* Header rojo */}
        <Header title="Órdenes de Trabajo" />


        {/* Tabs */}
        <Paper
          elevation={0}
          sx={{
            mt: 2,
            borderRadius: 3,
            overflow: "hidden",
            border: "1px solid #e6e6e6",
            bgcolor: "#fff",
            boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
          }}
        >
          <Tabs
            value={tab}
            onChange={(_, v) => setTab(v)}
            variant="fullWidth"
            sx={{
              "& .MuiTab-root": { fontWeight: 900 },
              "& .MuiTabs-indicator": { height: 4, bgcolor: "#d32f2f" },
            }}
          >
            <Tab
              value="Proceso"
              label="EN PROCESO"
              icon={<BuildIcon />}
              iconPosition="start"
            />
            <Tab
              value="Programada"
              label="PROGRAMADAS"
              icon={<ScheduleIcon />}
              iconPosition="start"
            />

          </Tabs>
        </Paper>

        {/* Lista */}
        <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 2 }}>
          {filtered.map((ot) => (
            <Paper
              key={`${ot.empresa}-${ot.numero_ot}`}
              onClick={() => navigate(`/ot/${ot.numero_ot}`, { state: { ot } })}

              sx={{
                cursor: "pointer",
                borderRadius: 3,
                p: 2,
                border: "1px solid #e6e6e6",
                bgcolor: "#fff",
                boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
                "&:active": { transform: "scale(0.99)" },
              }}
            >
              {/* Cabecera card */}
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography sx={{ fontWeight: 900, fontSize: 18 }}>
                  OT #{ot.numero_ot}
                </Typography>

                <Chip
                  label={
                    ot.estatus === "Proceso"
                      ? "Proceso"
                      : "Programada"
                  }
                  sx={{
                    fontWeight: 900,
                    letterSpacing: 0.5,
                    borderRadius: 2,
                    px: 1,
                    color: "#fff",
                    bgcolor:
                      ot.estatus === "Proceso"
                        ? "#F57C00"   // naranja fuerte
                        : "#616161",  // gris oscuro elegante
                  }}
                />

              </Box>

              <Divider sx={{ my: 1.5 }} />

              {/* Contenido */}
              <Typography sx={{ fontWeight: 900, color: "#111" }}>Cliente</Typography>
              <Typography sx={{ mb: 1 }}>{ot.cliente || "--"}</Typography>

              <Grid container spacing={1.5}>
                <Grid size={{ xs: 12 }}>
                  <Typography sx={{ fontWeight: 900, color: "#111" }}>Fecha programada</Typography>
                  <Typography>{fmtDateTime(ot.fecha_programada)}</Typography>
                </Grid>

                <Grid size={{ xs: 12 }}>
                  <Typography sx={{ fontWeight: 900, color: "#111" }}>Unidades</Typography>
                  <Typography>
                    {(ot.unidades || [])
                      .map((u) => `${u.modelo}${u.numero ? ` (${u.numero})` : ""}`)
                      .join(", ") || "--"}
                  </Typography>
                </Grid>
              </Grid>
            </Paper>
          ))}

          {!filtered.length && (
            <Paper
              sx={{
                borderRadius: 3,
                p: 2,
                border: "1px solid #e6e6e6",
                bgcolor: "#fff",
                textAlign: "center",
              }}
            >
              <Typography sx={{ fontWeight: 900 }}>Sin resultados</Typography>
              <Typography sx={{ color: "#666" }}>
                No hay OTs en "{tab}".
              </Typography>
            </Paper>
          )}
        </Box>

        <Box sx={{ height: 20 }} />

        {/* Loader */}
        <Backdrop
          open={loading}
          sx={{
            zIndex: (theme) => theme.zIndex.modal + 1,
            color: "#fff",
            backgroundColor: "rgba(0, 0, 0, 0.8)",
          }}
        >
          <CircularProgress sx={{ color: "#dc2626" }} />
        </Backdrop>
      </Box>
    </Box>
  );
}

/** Helpers */
function parseDate(str) {
  // "2026-02-16 08:00:00" -> Date
  if (!str) return new Date();
  return new Date(str.replace(" ", "T"));
}

function fmtDateTime(str) {
  const d = parseDate(str);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, "0");
  const mi = String(d.getMinutes()).padStart(2, "0");
  return `${dd}/${mm}/${yyyy} ${hh}:${mi}`;
}

function fmtLongDate(d) {
  const meses = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
  ];
  return `${d.getDate()} de ${meses[d.getMonth()]}, ${d.getFullYear()}`;
}
