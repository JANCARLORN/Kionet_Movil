import { useState } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from '/vite.svg'
import './App.css'
import { Navigate, Routes, Route, useLocation } from 'react-router-dom'
import { Box } from '@mui/material'
import Login from './pages/Login'
import Menu from './pages/Menu'
import { esES as coreEsES } from '@mui/material/locale';
import { createTheme, ThemeProvider } from '@mui/material/styles';

import PrivateRoute from "./components/PrivateRoute"
import Asistencia from './pages/Asistencia'
import Aclaraciones from './pages/Aclaraciones'
import Ots from './pages/OTs'
import OtDetalle from './pages/OtDetalle'
import ChecadaAdministrativa from './pages/ChecadaAdministrativa'
import ChecadaOperativa from './pages/ChecadaOperativa'
import Izaje from './pages/Izaje'
import PrestamoDetalle from './pages/PrestamoDetalle'
import Error403 from './pages/403'
const customTheme = createTheme({
  palette: {
    primary: {
      main: '#C62828', // rojo fuerte
    },
  },
  typography: {
    fontFamily: `'Poppins', 'Roboto', 'Helvetica', 'Arial', sans-serif`,
  },
}, coreEsES);

function App() {
 

  return (
    <ThemeProvider theme={customTheme}>
      <Box>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/403" element={<Error403 />} />
          <Route path="/login" element={<Login />} />
          <Route path="/menu" element={<PrivateRoute><Menu/></PrivateRoute>}/>
          <Route path="/asistencia" element={<PrivateRoute ><Asistencia/></PrivateRoute>}/>
          <Route path="/aclaraciones/:id" element={<PrivateRoute><Aclaraciones/></PrivateRoute>} />
          <Route path="/ots" element={<PrivateRoute permiso="OPERATIVO"><Ots/></PrivateRoute>} />
          <Route path="/ot/:numero_ot" element={<PrivateRoute permiso="OPERATIVO"><OtDetalle/></PrivateRoute>} />
          <Route path="/checadaadministrativa" element={<PrivateRoute permiso="CHECADA_ADMIN"><ChecadaAdministrativa/></PrivateRoute>} />
          <Route path="/checadaoperativa" element={<PrivateRoute permiso="CHECADA_OP"><ChecadaOperativa/></PrivateRoute>} />
          <Route path="/prestamos_izaje" element={<PrivateRoute permiso="OPERATIVO"><Izaje/></PrivateRoute>} />
          <Route path="/prestamo/:id" element={<PrivateRoute permiso="OPERATIVO"><PrestamoDetalle/></PrivateRoute>} />
        </Routes>
      </Box>
    </ThemeProvider>


  )
}

export default App
