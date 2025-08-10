import { useState, useEffect } from "react";

const BACKEND_URL = "https://localhost:44342"; // Ajusta tu backend

export default function FlujoReservaCinepolis({ pelicula }) {
  const [salas, setSalas] = useState([]);
  const [salaSeleccionada, setSalaSeleccionada] = useState("");
  const [fechas, setFechas] = useState([]);
  const [fechaSeleccionada, setFechaSeleccionada] = useState("");
  const [funciones, setFunciones] = useState([]);
  const [cargando, setCargando] = useState(false);

  // 1. Cargar salas/cines para la peli
  useEffect(() => {
    if (!pelicula) return;
    setCargando(true);
    fetch(`${BACKEND_URL}/api/funciones/por-pelicula?peliculaId=${pelicula.id}`)
      .then(res => res.json())
      .then(data => {
        // Obtener salas únicas
        const unicas = Array.from(new Set(data.map(f => f.Sala.Nombre)));
        setSalas(unicas);
        setFunciones(data);
        setCargando(false);
      })
      .catch(() => setCargando(false));
  }, [pelicula]);

  // 2. Calcular fechas disponibles para la sala seleccionada
  useEffect(() => {
    if (!salaSeleccionada || !funciones.length) {
      setFechas([]);
      setFechaSeleccionada("");
      return;
    }
    // Obtener fechas únicas para esa sala
    const fechasUnicas = Array.from(
      new Set(
        funciones
          .filter(f => f.Sala.Nombre === salaSeleccionada)
          .map(f => f.FechaHora.split("T")[0])
      )
    );
    setFechas(fechasUnicas);
    setFechaSeleccionada("");
  }, [salaSeleccionada, funciones]);

  // 3. Filtrar funciones finales por sala y fecha
  const funcionesFiltradas = funciones.filter(f =>
    (!salaSeleccionada || f.Sala.Nombre === salaSeleccionada) &&
    (!fechaSeleccionada || f.FechaHora.startsWith(fechaSeleccionada))
  );

  return (
    <div style={{background: "#23282f", color: "#fff", padding: 32, borderRadius: 12, marginTop: 20}}>
      <h3 style={{marginTop: 0}}>Reserva tu entrada</h3>

      {/* Paso 1: Selecciona sala/cine */}
      <div style={{marginBottom: 18}}>
        <label>Selecciona el cine:</label><br />
        <select value={salaSeleccionada} onChange={e => setSalaSeleccionada(e.target.value)} style={{padding: 7, fontSize: 15, borderRadius: 6}}>
          <option value="">Elige un cine</option>
          {salas.map(sala => (
            <option key={sala} value={sala}>{sala}</option>
          ))}
        </select>
      </div>

      {/* Paso 2: Selecciona fecha */}
      {salaSeleccionada && (
        <div style={{marginBottom: 18}}>
          <label>Selecciona la fecha:</label><br />
          <select value={fechaSeleccionada} onChange={e => setFechaSeleccionada(e.target.value)} style={{padding: 7, fontSize: 15, borderRadius: 6}}>
            <option value="">Elige una fecha</option>
            {fechas.map(fecha => (
              <option key={fecha} value={fecha}>
                {new Date(fecha).toLocaleDateString("es-HN", {weekday: "short", year: "numeric", month: "short", day: "numeric"})}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Paso 3: Mostrar horarios */}
      {(fechaSeleccionada && funcionesFiltradas.length > 0) && (
        <div style={{marginBottom: 16}}>
          <label>Horarios disponibles:</label><br />
          <div style={{display: "flex", gap: 16, marginTop: 9}}>
            {funcionesFiltradas.map(funcion => (
              <button key={funcion.FuncionId} style={{
                padding: "9px 17px",
                border: "none",
                borderRadius: 7,
                background: "#04bf78",
                color: "#fff",
                fontWeight: 600,
                cursor: "pointer"
              }}>
                {new Date(funcion.FechaHora).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Si no hay horarios, muestra el mensaje */}
      {(fechaSeleccionada && funcionesFiltradas.length === 0) && (
        <div style={{marginTop: 16, color: "#fa8888"}}>
          No hay horarios para esa fecha en este cine.
        </div>
      )}

      {cargando && <div>Cargando...</div>}
    </div>
  );
}
