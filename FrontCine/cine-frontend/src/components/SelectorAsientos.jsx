import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import './SelectorAsientos.css';

const FILAS = 'ABCDEFGHIJ'.split('');
const COLUMNAS = Array.from({ length: 20 }, (_, i) => i + 1);

export default function SelectorAsientos() {
  const { idFuncion } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const incoming = location.state || {};

  const cantidades = incoming.cantidades || {};
  const detalleFuncionRaw = incoming.detalleFuncion || {};
  const poster = incoming.poster || '';
  const ticketCost = incoming.ticketCost || 0;

  const funcionId = detalleFuncionRaw.Id || detalleFuncionRaw.id || detalleFuncionRaw.FuncionId || detalleFuncionRaw.funcionId || idFuncion;
  const detalleFuncion = { ...detalleFuncionRaw, Id: funcionId };
  const cantidadBoletos = Object.values(cantidades).reduce((a, v) => a + v, 0);

  const [ocupados, setOcupados] = useState([]);
  const [selectedAsientos, setSelectedAsientos] = useState([]);

  useEffect(() => {
    fetch(`https://localhost:44342/api/funciones/${idFuncion}/asientos`)
      .then(res => res.json())
      .then(data => setOcupados(data || []));
  }, [idFuncion]);

  const toggle = (fila, columna, sillaRuedas) => {
    const yaOcupado = ocupados.some(a => a.Fila === fila && a.Columna === columna);
    if (yaOcupado) return;
    setSelectedAsientos(prev => {
      const existe = prev.some(x => x.Fila === fila && x.Columna === columna);
      if (existe)
        return prev.filter(x => !(x.Fila === fila && x.Columna === columna));
      if (prev.length < cantidadBoletos)
        return [...prev, { Fila: fila, Columna: columna, sillaRuedas }];
      return prev;
    });
  };

  const handleContinue = () => {
    const seatLabels = selectedAsientos.map(s => ({
      fila: s.Fila,
      columna: s.Columna
    }));
    const bookingData = {
      idFuncion: funcionId,
      cantidades,
      detalleFuncion,
      poster,
      ticketCost,
      selectedSeats: seatLabels
    };
    localStorage.setItem('bookingData', JSON.stringify(bookingData));
    navigate('/snacks', { state: bookingData });
  };

  const handleBack = () => navigate(-1);

  return (
    <div className="selector-container">
      <button className="selector-back-btn" onClick={handleBack}>
        ← Regresar
      </button>
      <h2 className="selector-title">
        <span role="img" aria-label="sala">🎬</span> Selecciona tus asientos
        <span className="sala-nombre">{detalleFuncion.Sala ? ` · Sala ${detalleFuncion.Sala}` : ""}</span>
      </h2>
      <div className="screen">
        <span>Pantalla</span>
      </div>
      <div className="asientos-grid">
        {FILAS.map(fila => (
          <div key={fila} className="fila-row">
            <div className="fila-label">{fila}</div>
            {COLUMNAS.map(col => {
              const ocupado = ocupados.some(a => a.Fila === fila && a.Columna === col);
              const isSelected = selectedAsientos.some(s => s.Fila === fila && s.Columna === col);
              const sillaRuedas = (col === 20 && ['H','I','J'].includes(fila));
              const estado = ocupado
                ? 'reservado'
                : isSelected
                  ? 'seleccionado'
                  : 'disponible';
              return (
                <motion.button
                  key={`${fila}-${col}`}
                  className={`asiento ${estado}${sillaRuedas ? " silla" : ""}`}
                  onClick={() => toggle(fila, col, sillaRuedas)}
                  disabled={ocupado}
                  title={`Fila ${fila}, Asiento ${col}${sillaRuedas ? " (Silla de ruedas)" : ""}`}
                  whileHover={!ocupado ? { scale: 1.10 } : {}}
                  whileTap={!ocupado ? { scale: 0.96 } : {}}
                  transition={{ type: 'spring', stiffness: 330, damping: 22 }}
                >
                  {sillaRuedas
                    ? <span className="emoji-wheel" role="img" aria-label="rueda">♿</span>
                    : col}
                </motion.button>
              );
            })}
          </div>
        ))}
      </div>
      <div className="legend">
        <div><span className="legend-box disponible" /> Disponible</div>
        <div><span className="legend-box reservado" /> Reservado</div>
        <div><span className="legend-box seleccionado" /> Seleccionado</div>
        <div><span className="legend-box silla" /> Silla de ruedas</div>
      </div>
      <div className="count">
        {selectedAsientos.length} de {cantidadBoletos} seleccionados
      </div>
      <div className="actions">
        <button
          className="btn-continuar"
          disabled={selectedAsientos.length !== cantidadBoletos}
          onClick={handleContinue}
        >
          CONTINUAR
        </button>
      </div>
    </div>
  );
}
