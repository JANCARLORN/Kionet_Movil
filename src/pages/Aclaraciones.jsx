import React, { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    Box,
    Card,
    Typography,
    IconButton,
    Paper,
    Chip,
    Button,
    TextField,
    Stack,
    CircularProgress,
} from "@mui/material";

import HomeIcon from "@mui/icons-material/Home";
import CloseIcon from "@mui/icons-material/Close";
import SendIcon from "@mui/icons-material/Send";

import Header from "../components/Header";
import { crearAclaracionApi } from "../services/api"; // ajusta ruta

export default function Aclaraciones() {
    const navigate = useNavigate();
    const { id } = useParams(); // id asistencia

    const [selected, setSelected] = useState([]);
    const [texto, setTexto] = useState("");
    const [loading, setLoading] = useState(false);
    const max = 10;

    // Opciones ejemplo (ajústalas a las tuyas)
    const opciones = useMemo(
        () => [
            "NO FALTÉ",
            "NO LLEGUÉ TARDE",
            "NO ME PAGARON TAXI",
            "NO ME PAGARON PRIMA DOMINICAL",
            "ME FALTA COMPENSACIÓN: NOCHE",
            "ME FALTA COMPENSACIÓN: URBANO",
            "PRUEBA TI",
        ],
        []
    );

    const toggle = (label) => {
        setSelected((prev) => {
            if (prev.includes(label)) return prev.filter((x) => x !== label);
            if (prev.length >= max) return prev;
            return [...prev, label];
        });
    };

    const handleEnviar = async () => {


        setLoading(true);
        try {
            const payload = {
                aclaracion: selected.join(", "),
                etiquetas: selected.join(", "),
            };


            await crearAclaracionApi(id, payload);

            // regresa a asistencia (o donde quieras)
            navigate(-1);
        } catch (e) {
            console.error(e);
            alert("Error al enviar aclaración");
        } finally {
            setLoading(false);
        }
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
                <Header title="Aclaraciones" />

                {/* Contenido */}
                <Paper
                    elevation={0}
                    sx={{
                        mt: 2,
                        borderRadius: 3,
                        p: 2.5,
                        border: "1px solid #e6e6e6",
                        bgcolor: "#fff",
                        boxShadow: "0 6px 16px rgba(0,0,0,0.08)",
                    }}
                >
                    <Typography sx={{ fontWeight: 900, fontSize: 20 }}>
                        Aclaraciones Seleccionadas {selected.length}/{max}
                    </Typography>

                    {/* Chips */}
                    <Stack spacing={1.5} sx={{ mt: 2 }}>
                        {opciones.map((opt) => {
                            const active = selected.includes(opt);
                            return (
                                <Chip
                                    key={opt}
                                    label={opt}
                                    onClick={() => toggle(opt)}
                                    variant={active ? "filled" : "outlined"}
                                    sx={{
                                        py: 2.5,
                                        borderRadius: 999,
                                        fontWeight: 900,
                                        fontSize: 16,
                                        bgcolor: active ? "#e0e0e0" : "#f5f5f5",
                                        borderColor: "#cfcfcf",
                                        justifyContent: "flex-start",
                                        "& .MuiChip-label": { width: "100%", textAlign: "left" },
                                    }}
                                />
                            );
                        })}
                    </Stack>

                    {/* Texto libre opcional */}


                    {/* Resumen seleccionado */}
                    <Typography sx={{ mt: 1.5, color: "#666", fontWeight: 700 }}>
                        Seleccionadas: {selected.length ? selected.join(", ") : "Ninguna"}
                    </Typography>

                    {/* Botones */}
                    <Box sx={{ display: "flex", gap: 2, mt: 3 }}>
                        <Button
                            fullWidth
                            variant="contained"
                            startIcon={<CloseIcon />}
                            onClick={() => navigate(-1)}
                            sx={{
                                bgcolor: "#6b6b6b",
                                fontWeight: 900,
                                py: 1.5,
                                borderRadius: 2.5,
                                "&:hover": { bgcolor: "#5a5a5a" },
                            }}
                            disabled={loading}
                        >
                            CANCELAR
                        </Button>

                        <Button
                            fullWidth
                            variant="contained"
                            startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
                            onClick={handleEnviar}
                            sx={{
                                bgcolor: "#2e7d32",
                                fontWeight: 900,
                                py: 1.5,
                                borderRadius: 2.5,
                                "&:hover": { bgcolor: "#256528" },
                            }}
                            disabled={loading}
                        >
                            ENVIAR
                        </Button>
                    </Box>
                </Paper>
            </Box>
        </Box>
    );
}
