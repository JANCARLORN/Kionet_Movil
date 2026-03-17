import React, { useRef, useState, useEffect } from "react";

import { useLocation, useNavigate, useParams } from "react-router-dom";
import { Box, Paper, Typography, Divider, Chip, Backdrop, CircularProgress, Button, Stack } from "@mui/material";
import Header from "../components/Header";
import { agregarEventoApi, existeEventoApi } from "../services/api";

export default function OtDetalle() {
    const navigate = useNavigate();
    const { numero_ot } = useParams();
    const { state } = useLocation();
    const fileRef = useRef(null);
    const fileRefSalida = useRef(null)
    const [foto, setFoto] = useState(null);
    const [fotoSalida, setFotoSalida] = useState(null)

    const [cargando, setCargando] = useState(false);
    const [error, setError] = useState("");
    const [bloquearEntrada, setBloquearEntrada] = useState(false);
    const [bloquearSalida, setBloquearSalida] = useState(false);
    const [bloquearHoraSalida, setBloquearHoraSalida] = useState(false)
    const ot = state?.ot;

    useEffect(() => {
        const cargarEvento = async () => {
            try {
                if (!ot?.numero_ot) return;

                setCargando(true);
                const r = await existeEventoApi(ot.id);

                if (r.exists && r.data?.hora_entrada) {

                    setBloquearEntrada(true);
                }
                if (r.exists && r.data?.id_imagen_salida) {
                    setBloquearSalida(true)
                    setBloquearHoraSalida(true)
                }
                if (r.exists && r.data?.hora_salida) {
                    setBloquearHoraSalida(true)
                }
            } catch (e) {
                console.error(e);
                // opcional: setError("No se pudo validar si ya existe entrada");
            } finally {
                setCargando(false);
            }
        };

        cargarEvento();
    }, [ot?.numero_ot]);

    const abrirCamara = () => {
        fileRef.current?.click();
    };

    const abrirCamaraSalida = () => {
        fileRefSalida.current?.click();
    };

    const onFotoChange = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // 1) Guardas foto para preview
        setFoto(file);

        try {
            setCargando(true);
            setError("");

            // 2) GPS
            const pos = await getPosition();
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;

            // 3) Hora
            const ahora = new Date();

            const hora_entrada = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")} ${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}:${String(ahora.getSeconds()).padStart(2, "0")}`;


            // 4) Payload completo (lo que tu API usa)
            const payload = {
                empresa: ot.empresa || "G",
                ot: ot.numero_ot,
                hora_entrada,
                latitud_entrada: lat,
                longitud_entrada: lng,
                imagen: file, // CLAVE: el File recién tomado
            };

            // 5) POST al endpoint
            const res = await agregarEventoApi(ot.id, payload);

            if (!res.success) {
                setError(res.message);
                return;
            }

            // 6) Éxito
            alert("Entrada registrada ✅");
            setBloquearEntrada(true)
            // opcional: limpiar input para permitir tomar la misma foto otra vez
            if (fileRef.current) fileRef.current.value = "";

        } catch (err) {
            console.error(err);
            setError(err.message || "No se pudo registrar la entrada");
        } finally {
            setCargando(false);
        }
    };

    const onFotoChangeSalida = async (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        // 1) Guardas foto para preview
        setFotoSalida(file);

        try {
            setCargando(true);
            setError("");

            // 2) GPS
            const pos = await getPosition();
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;

            // 3) Hora
            const ahora = new Date();

            const hora_salida = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")} ${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}:${String(ahora.getSeconds()).padStart(2, "0")}`;


            // 4) Payload completo (lo que tu API usa)
            const payload = {
                empresa: ot.empresa || "G",
                ot: ot.numero_ot,
                hora_salida,
                latitud_salida: lat,
                longitud_salida: lng,
                imagen_salida: file, // CLAVE: el File recién tomado
            };

            // 5) POST al endpoint
            const res = await agregarEventoApi(ot.id, payload);

            if (!res.success) {
                setError(res.message);
                return;
            }

            // 6) Éxito
            alert("Salida registrada ✅");
            setBloquearSalida(true)
            // opcional: limpiar input para permitir tomar la misma foto otra vez
            if (fileRefSalida.current) fileRefSalida.current.value = "";

        } catch (err) {
            console.error(err);
            setError(err.message || "No se pudo registrar la entrada");
        } finally {
            setCargando(false);
        }
    };

    const registrarHoraSalida = async () => {
        try {
            setCargando(true)
            setError('')

            const pos = await getPosition();
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;

            // 3) Hora
            const ahora = new Date();

            const hora_salida = `${ahora.getFullYear()}-${String(ahora.getMonth() + 1).padStart(2, "0")}-${String(ahora.getDate()).padStart(2, "0")} ${String(ahora.getHours()).padStart(2, "0")}:${String(ahora.getMinutes()).padStart(2, "0")}:${String(ahora.getSeconds()).padStart(2, "0")}`;

            const payload = {
                empresa: ot.empresa || "G",
                ot: ot.numero_ot,
                hora_salida,
                latitud_salida: lat,
                longitud_salida: lng,

            }

            const res = await agregarEventoApi(ot.id, payload);

            if (!res.success) {
                setError(res.message);
                return;
            }

            // 6) Éxito
            alert("Salida registrada ✅");
            setBloquearHoraSalida(true)


        } catch (err) {
            console.error(err);
            setError(err.message || "No se pudo registrar la entrada");
        } finally {
            setCargando(false);
        }
    }

    const getPosition = () =>
        new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            });
        });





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
                <Header title="Órdenes de Trabajo" onHome={() => navigate("/ots")} onBack={() => navigate("/ots")}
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

                    <Section title="Cliente" value={ot.cliente} />
                    <Section title="Fecha programada" value={fmtDateTime(ot.fecha_programada)} />

                    <Section
                        title="Unidades"
                        value={(ot.unidades || [])
                            .map((u) => `${u.modelo}${u.numero ? ` (${u.numero})` : ""}`)
                            .join(", ") || "--"}
                    />

                    <Divider sx={{ my: 1.5 }} />

                    <Section title="Servicio" value={ot.descripcionservicio} />
                    <Section title="Maniobra" value={ot.descripcionmaniobras} />
                    <Section title="Comentarios" value={ot.comentarios} />
                </Paper>
                {/* ✅ Acciones SOLO si está en Proceso */}
                {ot.estatus === "Proceso" && (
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
                            <Typography sx={{ fontWeight: 900, mt: 1 }}>
                                Entrada del servicio
                            </Typography>
                            <input
                                ref={fileRef}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                style={{ display: "none" }}
                                onChange={onFotoChange}
                                disabled={bloquearEntrada}
                            />


                            <Button
                                fullWidth
                                variant="contained"
                                sx={{ py: 1.4, fontWeight: 900, letterSpacing: 1 }}
                                onClick={abrirCamara}
                                disabled={bloquearEntrada || cargando}
                            >
                                {bloquearEntrada ? "ENTRADA YA REGISTRADA" : "TOMAR FOTO"}
                            </Button>


                            {foto && (
                                <img
                                    src={URL.createObjectURL(foto)}
                                    alt="evidencia"
                                    style={{ width: "100%", marginTop: 12, borderRadius: 12 }}
                                />
                            )}


                            <Typography sx={{ fontWeight: 900, mt: 1 }}>
                                Salida del servicio
                            </Typography>

                            <Button
                                disabled={bloquearHoraSalida}
                                fullWidth
                                variant="contained"
                                color="error"
                                sx={{ py: 1.4, fontWeight: 900, letterSpacing: 1 }}
                                onClick={registrarHoraSalida}

                            >
                                {bloquearHoraSalida ? "SALIDA YA REGISTRADA" : "REGISTRAR SALIDA"}
                            </Button>

                            <Typography sx={{ fontWeight: 900, mt: 1 }}>
                                Nota firmada
                            </Typography>

                            <input
                                ref={fileRefSalida}
                                type="file"
                                accept="image/*"
                                capture="environment"
                                style={{ display: "none" }}
                                onChange={onFotoChangeSalida}
                                disabled={bloquearSalida}
                            />


                            <Button
                                fullWidth
                                variant="contained"
                                sx={{ py: 1.4, fontWeight: 900, letterSpacing: 1 }}
                                onClick={abrirCamaraSalida}
                                disabled={bloquearSalida || cargando}
                            >
                                {bloquearSalida ? "SALIDA YA REGISTRADA" : "TOMAR FOTO"}
                            </Button>


                            {fotoSalida && (
                                <img
                                    src={URL.createObjectURL(foto)}
                                    alt="evidencia"
                                    style={{ width: "100%", marginTop: 12, borderRadius: 12 }}
                                />
                            )}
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
