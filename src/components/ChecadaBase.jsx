import React, { useEffect, useMemo, useState } from "react";
import { Box, Paper, Typography, Button, Stack, Backdrop, CircularProgress, Divider } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import PendingIcon from "@mui/icons-material/Pending";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import { agregarAsistenciaApi, getAsistenciaHoyApi } from "../services/api";

export default function ChecadaBase({ title, tipo, requiereGPS }) {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [estado, setEstado] = useState({ entrada: null, salida: null }); // solo UI (si luego haces GET, aquí lo llenas)
    const [error, setError] = useState("");
    const [okMsg, setOkMsg] = useState("");


    useEffect(() => {
        const cargarAsistenciaHoy = async () => {
            try {
                setLoading(true)

                const r = await getAsistenciaHoyApi()

                if (!r.success) {
                    console.error(r.message)
                    return
                }

                setEstado({
                    entrada: r.data?.timestarted || null,
                    salida: r.data?.timeended || null
                });


            } catch (e) {
                console.error(e)

            } finally {
                setLoading(false)
            }
        }

        cargarAsistenciaHoy()
    }, [])


    const getPosition = () =>
        new Promise((resolve, reject) => {
            if (!navigator.geolocation) return reject(new Error("Geolocalización no disponible"));
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            });
        });

    const onRegistrar = async () => {
        try {
            setLoading(true);
            setError("");
            setOkMsg("");

            let payload = { tipo };

            if (requiereGPS) {
                const pos = await getPosition();
                payload.latitud = pos.coords.latitude.toString();
                payload.longitud = pos.coords.longitude.toString();

            }

            const r = await agregarAsistenciaApi(payload);

            if (!r.success) {
                setError(r.message);
                return;
            }

            setOkMsg(r.data?.message || "Asistencia registrada correctamente ✅");

            // (Opcional) Actualiza UI local de entrada/salida solo para mostrar algo:
            const hora = fmtTime(new Date());
            setEstado((prev) => ({
                ...prev,
                entrada: prev.entrada || hora,
                salida: prev.entrada ? hora : prev.salida,
            }));
        } catch (e) {
            console.error(e);
            if (e?.code === 1) setError("Debes permitir la ubicación para registrar (CO).");
            else setError(e?.message || "No se pudo registrar");
        } finally {
            setLoading(false);
        }
    };

    const entradaRegistrada = !!estado.entrada;

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#f4f6f8", display: "flex", justifyContent: "center", py: 2, px: 2 }}>
            <Box sx={{ width: "100%", maxWidth: 420 }}>
                <Header title={title} onHome={() => navigate("/menu")} />



                <Paper sx={{ mt: 2, borderRadius: 3, p: 2, border: "1px solid #e6e6e6", bgcolor: "#fff", boxShadow: "0 6px 16px rgba(0,0,0,0.08)" }}>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                        {entradaRegistrada ? <CheckCircleIcon sx={{ color: "#16a34a" }} /> : <PendingIcon sx={{ color: "#f59e0b" }} />}
                        <Typography sx={{ fontWeight: 900 }}>
                            {entradaRegistrada ? "Entrada registrada" : "Pendiente de registro"}
                        </Typography>
                    </Box>

                    <Divider sx={{ my: 1.5 }} />

                    <Typography sx={{ fontSize: 16 }}>
                        <b>Entrada:</b> {estado.entrada || "--:--"}
                    </Typography>

                    <Typography sx={{ fontSize: 16, mt: 0.8 }}>
                        <b>Salida:</b> {estado.salida || "--:--"}
                    </Typography>
                </Paper>

                <Paper sx={{ mt: 2, borderRadius: 3, p: 2, border: "1px solid #e6e6e6", bgcolor: "#fff", boxShadow: "0 6px 16px rgba(0,0,0,0.08)" }}>
                    <Stack spacing={1.5}>
                        <Button
                            fullWidth
                            disabled={loading}
                            variant="contained"
                            sx={{
                                py: 2,
                                fontWeight: 900,
                                letterSpacing: 1,
                                borderRadius: 3,
                                bgcolor: "#16a34a",
                                "&:hover": { bgcolor: "#15803d" },
                            }}
                            onClick={onRegistrar}
                        >
                            REGISTRAR
                        </Button>

                        {requiereGPS && (
                            <Typography sx={{ color: "#666", textAlign: "center", fontWeight: 700 }}>
                                Se validará tu ubicación
                            </Typography>
                        )}

                        {okMsg && (
                            <Typography sx={{ color: "#16a34a", fontWeight: 900, textAlign: "center" }}>
                                {okMsg}
                            </Typography>
                        )}

                        {error && (
                            <Typography sx={{ color: "error.main", fontWeight: 900, textAlign: "center" }}>
                                {error}
                            </Typography>
                        )}
                    </Stack>
                </Paper>

                <Box sx={{ height: 20 }} />

                <Backdrop open={loading} sx={{ zIndex: (t) => t.zIndex.modal + 1, color: "#fff", backgroundColor: "rgba(0,0,0,0.8)" }}>
                    <CircularProgress sx={{ color: "#dc2626" }} />
                </Backdrop>
            </Box>
        </Box>
    );
}

function fmtLongDate(d) {
    const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
    return `${d.getDate()} de ${meses[d.getMonth()]}, ${d.getFullYear()}`;
}

function fmtTime(d) {
    const hh = String(d.getHours()).padStart(2, "0");
    const mi = String(d.getMinutes()).padStart(2, "0");
    return `${hh}:${mi}`;
}
