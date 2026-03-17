import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { getEmpleado } from "../api/api";
import logo from "../assets/log1.png";
import loadingGif from "../assets/loadig.gif";
import "./login.css";

export default function Login({ onLoginSuccess }) {
  const [empleadoId, setEmpleadoId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!empleadoId || !password) {
      setError("Ingresa número de empleado y contraseña");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const data = await getEmpleado(empleadoId);

      const passwordApi = data?.sistemaRH?.password;

      if (!passwordApi) {
        setError("Empleado no encontrado");
        return;
      }

      if (passwordApi !== password) {
        setError("Contraseña incorrecta");
        return;
      }

    
      // Guardar sesion
localStorage.setItem("empleado", JSON.stringify(data));
localStorage.setItem("loginEmpleadoNumber", empleadoId);  
      // ✅ cambiar pantalla
      onLoginSuccess();

    } catch (e) {
      console.error(e);
      setError("Error de conexión");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <img src={logo} className="logo" alt="Logo" />

      <div className="card">
        <h2>Iniciar Sesión</h2>

        {error && <div className="error">{error}</div>}

        <input
          type="number"
          placeholder="ID de Empleado"
          value={empleadoId}
          onChange={(e) => setEmpleadoId(e.target.value)}
        />

        <div className="password-wrapper">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Contraseña"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <span onClick={() => setShowPassword(!showPassword)}>
            {showPassword ? <FaEye /> : <FaEyeSlash />}
          </span>
        </div>

        <button onClick={handleLogin} disabled={loading}>
          INGRESAR
        </button>

        {loading && (
          <div className="loader">
            <img src={loadingGif} alt="Cargando" />
          </div>
        )}
      </div>
    </div>
  );
}
