import React from "react";
import { Card, Box, Typography, IconButton } from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import { useNavigate } from "react-router-dom";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";

export default function Header({
    title = "Módulo",
    homeTo = "/menu",
    onBack,
    date = new Date(),     // 👈 por default es hoy (automático)
}) {
    const navigate = useNavigate();

    return (
        <Card
            sx={{
                bgcolor: "#d32f2f",
                color: "#fff",
                borderRadius: 4,
                p: 3,
                boxShadow: "0 10px 20px rgba(0,0,0,0.18)",
            }}
        >
            <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                {onBack && (
                    <IconButton onClick={onBack} sx={{ color: "#fff" }}>
                        <ArrowBackIcon sx={{ fontSize: 30 }} />
                    </IconButton>
                )}
                <Box>
                    <Typography
                        sx={{
                            fontSize: 30,
                            fontWeight: 900,
                            lineHeight: 1.1,
                        }}
                    >
                        {title}
                    </Typography>

                    <Typography sx={{ opacity: 0.9, mt: 1 }}>
                        {fmtLongDate(date)}
                    </Typography>
                </Box>

                <IconButton sx={{ color: "#fff" }} onClick={() => navigate(homeTo)}>
                    <HomeIcon sx={{ fontSize: 34 }} />
                </IconButton>
            </Box>
        </Card>
    );
}

function fmtLongDate(d) {
    const meses = [
        "enero", "febrero", "marzo", "abril", "mayo", "junio",
        "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"
    ];
    return `${d.getDate()} de ${meses[d.getMonth()]}, ${d.getFullYear()}`;
}
