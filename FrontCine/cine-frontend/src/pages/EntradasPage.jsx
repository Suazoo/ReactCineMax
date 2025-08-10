import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import './EntradasPage.css';

const API_KEY = "05c9528255ffa6fb3a9efa3353af15da";

export default function EntradasPage() {
  const { idFuncion } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const posterFromState = location.state?.poster || "";

  const [detalleFuncion, setDetalleFuncion] = useState(null);
  const [tiposEntrada, setTiposEntrada] = useState([]);
  const [cantidades, setCantidades] = useState({});
  const [poster, setPoster] = useState("");

  useEffect(() => {
    fetch(`https://localhost:44342/api/funciones/detalle?id=${idFuncion}`)
      .then(res => res.json())
      .then(data => {
        setDetalleFuncion(data);
        if (!posterFromState) {
          const peliId = data?.IdExterna || data?.IdPeliculaTMDB || 1087192;
          fetch(`https://api.themoviedb.org/3/movie/${peliId}?api_key=${API_KEY}&language=es-ES`)
            .then(r => r.json())
            .then(peli => setPoster(peli.poster_path || ""))
            .catch(() => {});
        }
      }).catch(() => {});
    fetch(`https://localhost:44342/api/funcion-tipoentrada/por-funcion/${idFuncion}`)
      .then(res => res.json())
      .then(data => {
        setTiposEntrada(data);
        const cantidadesIniciales = {};
        data.forEach(tipo => cantidadesIniciales[tipo.Tipo] = 0);
        setCantidades(cantidadesIniciales);
      }).catch(() => {});
  }, [idFuncion, posterFromState]);

  const aumentar = tipo => setCantidades(prev => ({ ...prev, [tipo]: prev[tipo] + 1 }));
  const disminuir = tipo => setCantidades(prev => ({ ...prev, [tipo]: prev[tipo] > 0 ? prev[tipo] - 1 : 0 }));

  const calcularTotal = () =>
    Object.entries(cantidades).reduce((total, [tipo, cantidad]) => {
      const entrada = tiposEntrada.find(e => e.Tipo === tipo);
      const precio = entrada ? entrada.Precio + entrada.Servicio : 0;
      return total + cantidad * precio;
    }, 0);

  const totalBoletos = Object.values(cantidades).reduce((acc, val) => acc + val, 0);
  const ticketCost = calcularTotal();

  const irASelectorAsientos = () => {
    navigate(`/asientos/${idFuncion}`, {
      state: {
        cantidades,
        detalleFuncion,
        poster: posterFromState || poster,
        ticketCost
      }
    });
  };

  const handleBack = () => navigate(-1);

  if (!detalleFuncion)
    return (
      <div className="entradas-loader">
        Cargando...
      </div>
    );

  return (
    <div className="entradas-bg">
      {/* Fondo de colores vivos y formas decorativas */}
      <div className="decor-shape decor-shape1"></div>
      <div className="decor-shape decor-shape2"></div>
      {/* Botón de regreso */}
      <button className="btn-entradas-back" onClick={handleBack}>
        ← Volver
      </button>
      {/* Banner película */}
      <div className="entradas-banner">
        <img
          src={
            posterFromState
              ? `https://image.tmdb.org/t/p/w300${posterFromState}`
              : poster
                ? `https://image.tmdb.org/t/p/w300${poster}`
                : "https://via.placeholder.com/100x150?text=No+Image"
          }
          alt={detalleFuncion.Pelicula}
        />
        <div className="banner-info">
          <div className="banner-title">{detalleFuncion.Pelicula}</div>
          <div className="banner-room">{detalleFuncion.Sala || "Sala"}</div>
          <div className="banner-datetime">
            {detalleFuncion.FechaHora
              ? new Date(detalleFuncion.FechaHora).toLocaleString("es-ES")
              : ""}
          </div>
          <div className="banner-class">{detalleFuncion.Clasificacion}</div>
        </div>
      </div>
      {/* Card central */}
      <div className="entradas-card glassmorphism">
        <div className="entradas-titulo">Seleccione sus entradas</div>
        <div className="entradas-alerta">
          <span role="img" aria-label="info">ℹ️</span> Se cobra un costo por servicio por cada entrada comprada
        </div>
        <table className="entradas-tabla">
          <thead>
            <tr>
              <th>TIPO</th>
              <th>PRECIO</th>
              <th>SERVICIO</th>
              <th>CANT</th>
            </tr>
          </thead>
          <tbody>
            {tiposEntrada.length === 0 ? (
              <tr>
                <td colSpan={4} className="td-vacio">
                  No hay tipos de entrada.
                </td>
              </tr>
            ) : (
              tiposEntrada.map((tipo, idx) => (
                <tr key={idx}>
                  <td className="tipo-entrada">
                    {tipo.Tipo === "NIÑO" && <span className="tipo-icon">🧒</span>}
                    {tipo.Tipo === "3 ERA EDAD" && <span className="tipo-icon">👴</span>}
                    {tipo.Tipo === "ADULTO" && <span className="tipo-icon">🧑</span>}
                    <span>{tipo.Tipo}</span>
                  </td>
                  <td>L{tipo.Precio.toFixed(2)}</td>
                  <td>L{tipo.Servicio.toFixed(2)}</td>
                  <td>
                    <div className="btns-cant-group">
                      <button
                        className="btn-cant menos"
                        onClick={() => disminuir(tipo.Tipo)}
                        disabled={cantidades[tipo.Tipo] === 0}
                      >−</button>
                      <span className="cantidad-num">{cantidades[tipo.Tipo]}</span>
                      <button
                        className="btn-cant mas"
                        onClick={() => aumentar(tipo.Tipo)}
                      >＋</button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="entradas-total-row">
          <span>TOTAL: <span className="entradas-total-lempiras">L{ticketCost.toFixed(2)}</span></span>
          <span className="boletos-css">🎟️ x{totalBoletos}</span>
        </div>
        <button
          className="btn-entradas-continue"
          onClick={irASelectorAsientos}
          disabled={totalBoletos === 0}
        >
          CONTINUAR
        </button>
      </div>
    </div>
  );
}
