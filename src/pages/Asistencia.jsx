import React, { useMemo, useState, useEffect } from "react";
import {
    Box,
    Card,
    Typography,
    IconButton,
    Paper,
    FormControl,
    Select,
    MenuItem,
    Divider,
    Accordion,
    AccordionSummary,
    AccordionDetails,
    Chip,
    Grid,
    Backdrop,
    CircularProgress,
    Button
} from "@mui/material";


import HomeIcon from "@mui/icons-material/Home";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import EventAvailableIcon from "@mui/icons-material/EventAvailable";
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import { getAsistenciaApi } from "../services/api"; // ajusta ruta
import { useNavigate } from "react-router-dom";

import Header from "../components/Header";
export default function Asistencia() {
    const [apiData, setApiData] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const navigate = useNavigate();


    useEffect(() => {
        const fetchAsistencia = async () => {
            setLoading(true);
            setError("");
            try {

                const data = await getAsistenciaApi();


                setApiData(data.data || {});
            } catch (e) {
                console.error(e);
                setError("No se pudo cargar la asistencia");
            } finally {
                setLoading(false);
            }
        };

        fetchAsistencia();
    }, []);


    const weekIds = useMemo(
        () => Object.keys(apiData || {}).sort((a, b) => Number(b) - Number(a)),
        [apiData]
    );


    const [weekSelected, setWeekSelected] = useState("");

    const [expandedDayId, setExpandedDayId] = useState(null);
    useEffect(() => {
        // cuando ya llegaron semanas y aún no hay seleccionada
        if (!weekSelected && weekIds.length) {
            setWeekSelected(weekIds[0]); // la más reciente
        }
    }, [weekIds, weekSelected]);

    const weekDays = useMemo(() => {
        const arr = apiData?.[weekSelected] || [];
        return [...arr].sort((a, b) => new Date(a.date) - new Date(b.date));
    }, [apiData, weekSelected]);

    const dias = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];

    const parseDate = (dateStr) => new Date(dateStr.replace(" ", "T"));

    const buildWeekLabel = (daysArray) => {
        if (!daysArray?.length) return "Semana";

        const sorted = [...daysArray].sort((a, b) => parseDate(a.date) - parseDate(b.date));
        const start = parseDate(sorted[0].date); // lunes (o primer día)
        const end = parseDate(sorted[sorted.length - 1].date);

        const weekNum = getWeekFromFirstMonday(start);


        return `Semana ${weekNum} - ${dias[start.getDay()]} ${start.getDate()} al ${dias[end.getDay()]} ${end.getDate()}`;
    };


    const fmtDDMM = (d) => `${String(d.getDate()).padStart(2, "0")}/${String(d.getMonth() + 1).padStart(2, "0")}`;



    const chipsForDay = (row) => {
        const list = [];
        if (row.isnotassistance === 1) list.push({ label: "Falta", color: "error", icon: <WarningAmberIcon /> });
        if (row.esretardo === 1) list.push({ label: "Retardo", color: "warning", icon: <AccessTimeIcon /> });
        if (row.vacaciones === 1) list.push({ label: "Vacaciones", color: "info", icon: <CalendarMonthIcon /> });
        if (row.incapacidad === 1) list.push({ label: "Incapacidad", color: "info", icon: <EventAvailableIcon /> });
        if (!list.length) list.push({ label: "OK", color: "success", icon: <EventAvailableIcon /> });
        return list;
    };

    const getWeekFromFirstMonday = (date) => {
        const d = new Date(date.getFullYear(), date.getMonth(), date.getDate());

        // 1) Primer día del año
        const jan1 = new Date(d.getFullYear(), 0, 1);

        // 2) Primer lunes del año (>= 1 de enero)
        const jan1Day = jan1.getDay() === 0 ? 7 : jan1.getDay(); // domingo=7
        const daysToFirstMonday = (8 - jan1Day) % 7; // 0 si ya es lunes
        const firstMonday = new Date(jan1);
        firstMonday.setDate(jan1.getDate() + daysToFirstMonday);

        // 3) Lunes de la semana actual
        const dDay = d.getDay() === 0 ? 7 : d.getDay();
        const monday = new Date(d);
        monday.setDate(d.getDate() + (1 - dDay));

        // 4) Calcular semana desde ese primer lunes
        const diffDays = Math.floor((monday - firstMonday) / 86400000);
        return Math.floor(diffDays / 7) + 1;
    };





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
                {/* Header rojo (patrón app) */}
                <Header title="Asistencia" />

                {/* Select Semana (como tu diseño) */}
                <Paper
                    elevation={0}
                    sx={{
                        mt: 2,
                        borderRadius: 3,
                        p: 2,
                        border: "1px solid #e6e6e6",
                        bgcolor: "#fff",
                        boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
                    }}
                >
                    <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                        <Typography sx={{ fontWeight: 800, fontSize: 22, minWidth: 95 }}>
                            Semana:
                        </Typography>

                        <FormControl fullWidth>
                            <Select
                                value={weekSelected}
                                onChange={(e) => setWeekSelected(e.target.value)}
                                renderValue={() => buildWeekLabel(apiData[weekSelected])}
                            >
                                {weekIds.map((w) => (
                                    <MenuItem key={w} value={w}>
                                        {buildWeekLabel(apiData[w])}
                                    </MenuItem>
                                ))}
                            </Select>

                        </FormControl>
                    </Box>
                </Paper>

                {/* Lista de días (cards compactas + desplegable) */}
                <Box sx={{ mt: 2, display: "flex", flexDirection: "column", gap: 1 }}>
                    {weekDays.map((row) => {
                        const d = parseDate(row.date);
                        const dayName = dias[d.getDay()];
                        const ddmm = fmtDDMM(d);

                        const start = row.timestarted ? row.timestarted : "--:--";
                        const end = row.timeended ? row.timeended : "--:--";
                        const hasAclaracion = row.aclaraciones && row.horaaclaracion;

                        return (
                            <Accordion
                                key={row.id}
                                expanded={expandedDayId === row.id}
                                onChange={() => setExpandedDayId(expandedDayId === row.id ? null : row.id)}
                                disableGutters
                                elevation={0}
                                sx={{
                                    borderRadius: 3,
                                    overflow: "hidden",
                                    border: "1px solid #e6e6e6",
                                    bgcolor: "#fff",
                                    boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
                                    "&:before": { display: "none" },
                                }}
                            >
                                <AccordionSummary
                                    expandIcon={<ExpandMoreIcon />}
                                    sx={{
                                        px: 2.3,
                                        py: 1.3,
                                        "& .MuiAccordionSummary-content": {
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            gap: 2,
                                        },
                                    }}
                                >
                                    {/* IZQUIERDA */}
                                    <Box sx={{ minWidth: 130 }}>
                                        <Typography sx={{ fontWeight: 900, fontSize: 18, lineHeight: 1 }}>
                                            {dayName}
                                        </Typography>

                                        <Typography sx={{ fontWeight: 900, fontSize: 18, lineHeight: 1.1 }}>
                                            {ddmm}
                                        </Typography>

                                        {/* 👇 CHIP visible sin desplegar */}
                                        <Box sx={{ mt: 1 }}>
                                            {chipsForDay(row).map((c, idx) => (
                                                <Chip
                                                    key={idx}
                                                    icon={c.icon}
                                                    label={c.label}
                                                    color={c.color}
                                                    size="small"
                                                    sx={{
                                                        fontWeight: 700,
                                                        borderRadius: 2,
                                                    }}
                                                />
                                            ))}

                                        </Box>
                                    </Box>

                                    {/* DERECHA (horas) */}
                                    <Box sx={{ display: "flex", gap: 5, alignItems: "center" }}>
                                        <Typography sx={{ fontSize: 18, fontWeight: 700 }}>
                                            {start}
                                        </Typography>

                                        <Typography sx={{ fontSize: 18, fontWeight: 700 }}>
                                            {end}
                                        </Typography>
                                    </Box>
                                </AccordionSummary>


                                <AccordionDetails sx={{ px: 2.3, pb: 2.3, pt: 0.5 }}>
                                    <Divider sx={{ mb: 2 }} />



                                    {/* Métricas (igual estilo) */}
                                    <Grid container spacing={2}>
                                        <Grid size={{ xs: 6 }}>
                                            <Metric title="Falta" value={row.isnotassistance === 1 ? "Sí" : "No"} />
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Metric title="Retardos" value={row.esretardo === 1 ? "Sí" : "No"} />
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Metric title="Vacaciones" value={row.vacaciones === 1 ? "Sí" : "No"} />
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Metric title="Hr. Extra" value={`${Number(row.extrahour || 0).toFixed(2)} hrs`} />
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Metric title="Hr. Compo" value={`${Number(row.comphour || 0).toFixed(2)} hrs`} />
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Metric title="Hr. Triple" value={`${Number(row.triplehour || 0).toFixed(2)} hrs`} />
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Metric title="Incapacidades" value={row.incapacidad === 1 ? "Sí" : "No"} />
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Metric title="Prem. serv. 1" value={row.tienepremioserv1 === 1 ? "Sí" : "No"} />
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Metric title="Prem. serv. 2" value={row.tienepremioserv2 === 1 ? "Sí" : "No"} />
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Metric title="Compensación" value={row.compensacion === null ? "$0.00" : new Intl.NumberFormat("es-MX", {
                                                style: "currency",
                                                currency: "MXN",
                                            }).format(Number(row.compensacion))} />
                                        </Grid>
                                        <Grid size={{ xs: 6 }}>
                                            <Metric title="Prima Dominical" value={Number(row.primadominical) > 0 ? <CheckIcon /> : <CloseIcon />} />
                                        </Grid>

                                    </Grid>

                                    {/* Comentarios portal (verde) */}
                                    <Box
                                        sx={{
                                            mt: 2,
                                            borderRadius: 3,
                                            bgcolor: "#e9f7ea",
                                            border: "1px solid #bfe6c4",
                                            p: 2,
                                        }}
                                    >
                                        <Typography sx={{ fontWeight: 900, color: "#1b5e20" }}>
                                            Comentarios del portal
                                        </Typography>
                                        <Typography sx={{ color: "#1b5e20", mt: 0.5 }}>
                                            {row.comentariosportal || "Sin comentarios"}
                                        </Typography>
                                    </Box>
                                    {hasAclaracion ? (
                                        <Box
                                            sx={{
                                                mt: 2,
                                                p: 2,
                                                borderRadius: 3,
                                                bgcolor: "#E8F5E9",
                                                border: "1px solid #BFE6C4",
                                            }}
                                        >
                                            <Typography
                                                sx={{
                                                    fontWeight: 900,
                                                    color: "#1B5E20",
                                                    mb: 0.5,
                                                }}
                                            >
                                                Aclaración enviada
                                            </Typography>

                                            <Typography sx={{ color: "#1B5E20", fontWeight: 600 }}>
                                                {Array.isArray(row.aclaraciones)
                                                    ? row.aclaraciones.join(", ")
                                                    : row.aclaraciones}
                                            </Typography>

                                            <Typography sx={{ color: "#1B5E20", fontSize: 13, mt: 0.5 }}>
                                                {row.horaaclaracion}
                                            </Typography>
                                        </Box>
                                    ) : (
                                        <Button
                                            fullWidth
                                            variant="contained"
                                            onClick={() => navigate(`/aclaraciones/${row.id}`)}
                                            sx={{
                                                mt: 2,
                                                py: 1.5,
                                                borderRadius: 3,
                                                fontWeight: 900,
                                                letterSpacing: 1,
                                                bgcolor: "#fff",
                                                color: "#111",
                                                boxShadow: "0 10px 18px rgba(0,0,0,0.10)",
                                                border: "1px solid #e6e6e6",
                                                "&:hover": { bgcolor: "#f5f5f5" },
                                            }}
                                        >
                                            ACLARACIONES
                                        </Button>
                                    )}


                                </AccordionDetails>
                            </Accordion>
                        );
                    })}
                </Box>

                <Box sx={{ height: 20 }} />
            </Box>
            <Backdrop
                open={loading}
                sx={{
                    zIndex: (theme) => theme.zIndex.modal + 1,
                    color: "#fff",
                    backgroundColor: "rgba(0, 0, 0, 0.8)", // mismo valor
                }}
            >
                <CircularProgress sx={{ color: "#dc2626" }} />
            </Backdrop>
        </Box>
    );
}

function Metric({ title, value }) {
    return (
        <Box
            sx={{
                border: "1px solid #eee",
                borderRadius: 2.5,
                p: 0,
                textAlign: "center",
                bgcolor: "#fafafa",
                minHeight: 70,
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                gap: 0.3,
            }}
        >
            <Typography sx={{ fontWeight: 800, color: "#777", fontSize: 14 }}>
                {title}
            </Typography>
            <Typography sx={{ fontWeight: 900, fontSize: 18 }}>{value}</Typography>
        </Box>
    );
}
