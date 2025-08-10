import { useEffect, useState } from "react";
const BACKEND_URL = "https://localhost:44342"; // Ajusta tu backend

export default function SelectorReservaCinepolis({ pelicula }) {
  const [funciones, setFunciones] = useState([]);
  const [cines, setCines] = useState([]);
  const [cineSeleccionado, setCineSeleccionado] = useState("");
  const [formatos, setFormatos] = useState([]);
  const [formatoSeleccionado, setFormatoSeleccionado] = useState("");
  const [fechas, setFechas] = useState([]);
  const [fechaSeleccionada, setFechaSeleccionada] = useState("");
  const [disponibles, setDisponibles] = useState([]);

  // 1. Traer funciones de la película
  useEffect(() => {
    if (!pelicula) return;
    fetch(`${BACKEND_URL}/api/funciones/por-pelicula?peliculaId=${pelicula.id}`)
      .then(res => res.json())
      .then(data => setFunciones(data));
  }, [pelicula]);

  // 2. Cines únicos
  useEffect(() => {
    const cinesUnicos = [...new Set(funciones.map(f => f.Sala.Nombre))];
    setCines(cinesUnicos);
    setCineSeleccionado(cinesUnicos[0] || "");
  }, [funciones]);

  // 3. Formatos únicos
  useEffect(() => {
    const formats = [...new Set(funciones.filter(f => f.Sala.Nombre === cineSeleccionado).map(f => f.Sala.Tipo))];
    setFormatos(formats);
    setFormatoSeleccionado(formats[0] || "");
  }, [cineSeleccionado, funciones]);

  // 4. Fechas únicas
  useEffect(() => {
    const filtrados = funciones.filter(f =>
      f.Sala.Nombre === cineSeleccionado && f.Sala.Tipo === formatoSeleccionado
    );
    const uniqueDates = [
      ...new Set(filtrados.map(f =>
        new Date(f.FechaHora).toISOString().slice(0, 10)
      ))
    ];
    setFechas(uniqueDates);
    setFechaSeleccionada(uniqueDates[0] || "");
  }, [cineSeleccionado, formatoSeleccionado, funciones]);

  // 5. Funciones disponibles para el filtro actual
  useEffect(() => {
    const disponibles = funciones.filter(f =>
      f.Sala.Nombre === cineSeleccionado &&
      f.Sala.Tipo === formatoSeleccionado &&
      new Date(f.FechaHora).toISOString().slice(0, 10) === fechaSeleccionada
    );
    setDisponibles(disponibles);
  }, [cineSeleccionado, formatoSeleccionado, fechaSeleccionada, funciones]);

  return (
    <div style={{
      background: "#21242b",
      color: "#fff",
      borderRadius: 13,
      padding: 24,
      marginBottom: 22
    }}>
      <h2 style={{marginTop: 0, fontSize: 20}}>Reserva tu entrada</h2>
      {/* Selector de cine */}
      <div style={{marginBottom: 15}}>
        <span>Selecciona el cine: </span>
        <select value={cineSeleccionado} onChange={e => setCineSeleccionado(e.target.value)}>
          {cines.map(cine => <option key={cine} value={cine}>{cine}</option>)}
        </select>
      </div>
      {/* Selector de formato */}
      <div style={{marginBottom: 12}}>
        <span>Opciones especiales: </span>
        {formatos.map(f =>
          <button
            key={f}
            style={{
              marginRight: 8, background: formatoSeleccionado === f ? "#0ed99c" : "#232c38",
              color: "#fff", border: "none", borderRadius: 7, padding: "6px 18px", cursor: "pointer"
            }}
            onClick={() => setFormatoSeleccionado(f)}
          >{f}</button>
        )}
      </div>
      {/* Selector de fecha */}
      <div style={{marginBottom: 12}}>
        <span>Selecciona la fecha: </span>
        {fechas.map(fecha =>
          <button
            key={fecha}
            style={{
              marginRight: 8, background: fechaSeleccionada === fecha ? "#efb810" : "#232c38",
              color: "#fff", border: "none", borderRadius: 7, padding: "6px 16px", cursor: "pointer"
            }}
            onClick={() => setFechaSeleccionada(fecha)}
          >{new Date(fecha).toLocaleDateString("es-HN", {weekday: "short", day: "2-digit", month: "2-digit"})}</button>
        )}
      </div>
      {/* Horarios disponibles */}
      <div>
        <b>Horarios disponibles:</b>
        <div style={{display: "flex", gap: 14, marginTop: 10, flexWrap: "wrap"}}>
          {disponibles.length === 0 && <span>No hay horarios disponibles.</span>}
          {disponibles.map(f =>
            <button key={f.FuncionId}
              style={{
                background: "#04bf78", color: "#fff", border: "none", borderRadius: 6,
                padding: "7px 16px", fontWeight: 600, fontSize: 16
              }}
            >
              {new Date(f.FechaHora).toLocaleTimeString([], {hour: "2-digit", minute: "2-digit"})}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
