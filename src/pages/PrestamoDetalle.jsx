import React, { useRef, useState, useEffect } from "react";

import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Box, Paper, Typography, Divider, Chip, Backdrop, CircularProgress, Button, Stack } from "@mui/material";
import Header from "../components/Header";
import { AceptarPrestamoApi,verificarEstatusApi } from "../services/api";

export default function PrestamoDetalle() {
    const navigate = useNavigate();
    const { id } = useParams();
    const { state } = useLocation();
    const fileRef = useRef(null);
    const fileRefSalida = useRef(null)
    const [foto, setFoto] = useState(null);
    const [fotoSalida, setFotoSalida] = useState(null)

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");

    const [bloquearEstatus, setBloquearEstatus] = useState(false)
    const ot = state?.ot;


    useEffect(() => {
        const cargarEvento = async () => {
            try {
                if (!ot?.id) return;

                setCargando(true);
                const r = await verificarEstatusApi(ot.id);

                if (r.exists && r.estatus == "Terminada") {

                    setBloquearEstatus(true);
                }
                if (r.exists && r.estatus == "En Proceso") {
                    setBloquearEstatus(true);
                }            
            } catch (e) {
                console.error(e);
                // opcional: setError("No se pudo validar si ya existe entrada");
            } finally {
                setCargando(false);
            }
        };

        cargarEvento();
    }, [ot?.id]);


    const AceptarPrestamo = async () => {
        try {
            setCargando(true)
            setError('')


            const payload = {
                estatus: 1
            }

            const res = await AceptarPrestamoApi(ot.id, payload);

            if (!res.success) {
                setError(res.message);
                return;
            }

            alert("Prestamo Aceptado ✅");
            setBloquearEstatus(true)

        } catch (err) {
            console.error(err);
            setError(err.message || "No se pudo aceptar el prestamo");
        } finally {
            setCargando(false);
        }
    }





    // Si recargas la página, state se pierde
    if (!ot) {
        return (
            <Box sx={{ minHeight: "100vh", bgcolor: "#f4f6f8", display: "flex", justifyContent: "center", py: 2, px: 2 }}>
                <Box sx={{ width: "100%", maxWidth: 420 }}>
                    <Header title={`OT #${numero_ot}`} onHome={() => navigate("/menu")} />
                    <Paper sx={{ mt: 2, borderRadius: 3, p: 2 }}>
                        <Typography sx={{ fontWeight: 900 }}>No hay datos de la OT</Typography>
                        <Typography sx={{ color: "#666", mt: 1 }}>
                            Regresa a la lista y vuelve a entrar (o implementa la opción B con fetch).
                        </Typography>
                    </Paper>
                </Box>
            </Box>
        );
    }

    return (
        <Box sx={{ minHeight: "100vh", bgcolor: "#f4f6f8", display: "flex", justifyContent: "center", py: 2, px: 2 }}>
            <Box sx={{ width: "100%", maxWidth: 420 }}>
                <Header title="Prestamos de Izaje" onBack={() => navigate("/prestamos_izaje")}
                />

                <Paper
                    sx={{
                        mt: 2,
                        borderRadius: 3,
                        p: 2,
                        border: "1px solid #e6e6e6",
                        bgcolor: "#fff",
                        boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
                    }}
                >
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <Typography sx={{ fontWeight: 900, fontSize: 18 }}>
                            Prestamo #{ot.id}
                        </Typography>

                        <Chip
                            label={
                                ot.estatus === "En Proceso"
                                    ? "Proceso"
                                    : ot.estatus === "Abierto"
                                        ? "Abierto"
                                        : "Terminada"
                            }
                            sx={{
                                fontWeight: 900,
                                letterSpacing: 0.5,
                                borderRadius: 2,
                                px: 1,
                                color: "#fff",
                                bgcolor:
                                    ot.estatus === "En Proceso"
                                        ? "#2E7D32"
                                        : ot.estatus === "Abierto"
                                            ? "#F57C00"
                                            : "#616161"  // gris oscuro elegante
                            }}
                        />
                    </Box>

                    <Divider sx={{ my: 1.5 }} />

                    <Section title="Autoriza" value={ot.autoriza} />
                    <Section title="Fecha de Solicitud" value={fmtDateTime(ot.fecha)} />

                    <Section
                        title="Herramientas"
                        value={(ot.herramientas || [])
                            .map((u) => `${u.descripcion}${u.cantidad ? ` (${u.cantidad})` : ""}`)
                            .join("\n") || "--"}
                    />

                    <Divider sx={{ my: 1.5 }} />
                    <Section title="Tipo de Prestamo" value={ot.tipo_prestamo} />

                    <Section title="Comentarios" value={ot.comentarios} />

                    <Section title="Observaciones" value={ot.observaciones} />
                </Paper>
                {/* ✅ Acciones SOLO si está en Proceso */}
                {ot.estatus === "Abierto" && (
                    <Paper
                        sx={{
                            mt: 2,
                            borderRadius: 3,
                            p: 2,
                            border: "1px solid #e6e6e6",
                            bgcolor: "#fff",
                            boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
                        }}
                    >





                        <Stack spacing={1.5}>

                            <Button
                                disabled={bloquearEstatus}
                                fullWidth
                                variant="contained"
                                color="error"
                                sx={{ py: 1.4, fontWeight: 900, letterSpacing: 1 }}
                                onClick={AceptarPrestamo}

                            >
                                {bloquearEstatus ? "PRESTAMO ACEPTADO" : "ACEPTAR PRESTAMO"}
                            </Button>





                        </Stack>
                        {error && (
                            <Typography sx={{ color: "error.main", fontWeight: 800, mt: 1 }}>
                                {error}
                            </Typography>
                        )}

                    </Paper>
                )}

                <Box sx={{ height: 20 }} />
            </Box>
            <Backdrop
                open={cargando}
                sx={{
                    zIndex: (theme) => theme.zIndex.modal + 1,
                    color: "#fff",
                    backgroundColor: "rgba(0, 0, 0, 0.8)",
                }}
            >
                <CircularProgress sx={{ color: "#dc2626" }} />
            </Backdrop>

        </Box>
    );
}

function Section({ title, value }) {
    return (
        <Box sx={{ mb: 1.5 }}>
            <Typography sx={{ fontWeight: 900, color: "#111" }}>{title}</Typography>
            <Typography sx={{ whiteSpace: "pre-line" }}>{value || "--"}</Typography>
        </Box>
    );
}

function parseDate(str) {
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
