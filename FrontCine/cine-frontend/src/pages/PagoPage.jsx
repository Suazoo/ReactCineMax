import React, { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { PayPalScriptProvider, PayPalButtons } from "@paypal/react-paypal-js";
import { motion, AnimatePresence } from "framer-motion";
import "./PagoPage.css";

export default function PagoPage() {
  const navigate = useNavigate();
  const { state } = useLocation();

  const raw = state?.detalleFuncion
    ? state
    : JSON.parse(localStorage.getItem("bookingData") || "{}");

  const {
    pelicula = {},
    detalleFuncion = {},
    selectedSeats = [],
    selectedFood = [],
    poster = "",
    ticketCost = 0,
    snackCost = 0,
    seatLabels = []
  } = raw;

  const funcionId =
    detalleFuncion?.Id ||
    detalleFuncion?.id ||
    detalleFuncion?.FuncionId ||
    detalleFuncion?.funcionId;

  const posterUrl =
    pelicula.posterUrl ||
    (poster ? `https://image.tmdb.org/t/p/w500${poster}` : "");

  if (!detalleFuncion || !detalleFuncion.Sala) {
    return (
      <div className="pago-container">
        <h2>Datos incompletos</h2>
        <p>
          No se encontró <code>detalleFuncion</code>. Navega desde el flujo completo.
        </p>
        <button className="btn-back" onClick={() => navigate(-1)}>
          ← Volver
        </button>
      </div>
    );
  }

  // Countdown
  const [secondsLeft, setSecondsLeft] = useState(7 * 60);
  useEffect(() => {
    if (secondsLeft <= 0) return;
    const t = setTimeout(() => setSecondsLeft(s => s - 1), 1000);
    return () => clearTimeout(t);
  }, [secondsLeft]);
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");

  const totalBoletos = ticketCost;
  const totalComida = snackCost;
  const totalLempiras = totalBoletos + totalComida;
  const tasaCambio = 26.16;
  const totalUSD = (totalLempiras / tasaCambio).toFixed(2);

  const [form, setForm] = useState({
    nombre: "",
    apellido: "",
    email: "",
    club: "",
    tarjeta: "",
    vencimiento: "",
    cvv: ""
  });
  const [usePoints, setUsePoints] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);
  const [payWith, setPayWith] = useState("tarjeta");

  const handleChange = e =>
    setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const realizarCompra = async () => {
    const payloadRaw = seatLabels.length > 0 ? seatLabels : selectedSeats;
    const asientosReservar = payloadRaw.map(s => ({
      Fila: s.Fila || s.fila,
      Columna: s.Columna || s.columna
    }));

    if (!asientosReservar || asientosReservar.length === 0) {
      alert("Selecciona al menos un asiento.");
      setLoading(false);
      return;
    }

    if (!funcionId) {
      alert("No se encontró el ID de la función. Vuelve a seleccionar tus boletos.");
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `https://localhost:44342/api/funciones/${funcionId}/asientos`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(asientosReservar)
        }
      );
      if (!response.ok) throw new Error("Error reservando asientos.");

      const detallesAsientos = asientosReservar.map((s, i) => ({
        tipo: "Asiento",
        descripcion: `Fila ${s.Fila}, Asiento ${s.Columna}`,
        cantidad: 1,
        precioUnitario: ticketCost / asientosReservar.length,
        subtotal: ticketCost / asientosReservar.length
      }));

      const detallesSnacks = selectedFood.map(item => ({
        tipo: "Snack",
        descripcion: (item.name ?? item.Nombre) || "Snack",
        cantidad: Number(item.quantity ?? item.Cantidad),
        precioUnitario: Number(item.price ?? item.Precio),
        subtotal: Number(item.price ?? item.Precio) * Number(item.quantity ?? item.Cantidad)
      }));

      const detalles = [...detallesAsientos, ...detallesSnacks];

      const facturaPayload = {
        cliente: {
          nombre: form.nombre,
          apellido: form.apellido,
          email: form.email
        },
        detalles,
        total: totalLempiras
      };

      const resp = await fetch(
        "https://localhost:44342/api/facturas/registrar-compra",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(facturaPayload)
        }
      );

      if (!resp.ok) throw new Error("Error registrando la compra.");

      setShowSuccess(true);
      localStorage.removeItem("bookingData");
    } catch (error) {
      alert("Hubo un error al procesar tu compra: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    await realizarCompra();
  };

  const renderAsiento = (s, i) => (
    <li key={`${s.Fila || s.fila}-${s.Columna || s.columna}-${i}`}>
      Fila {s.Fila || s.fila}, Asiento {s.Columna || s.columna}
    </li>
  );

  return (
    <motion.div
      className="pago-page"
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      {/* ===== MODAL ÉXITO FUERA DEL LAYOUT ===== */}
      <AnimatePresence>
        {showSuccess && (
          <motion.div
            className="qr-overlay"
            initial={{ opacity: 0, y: 100 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 100 }}
            transition={{ duration: 0.4, type: "spring" }}
          >
            <motion.div
              className="qr-modal"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {/* Icono animado de check */}
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
                style={{ marginBottom: 16 }}
              >
                <svg width="64" height="64" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="32" fill="#2ecc71" />
                  <polyline
                    points="18,34 28,44 46,24"
                    fill="none"
                    stroke="#fff"
                    strokeWidth="5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </motion.div>
              <h3>¡Compra exitosa!</h3>
              <p>Revisa tu correo para ver tu boleto y QR de acceso.</p>
              <button onClick={() => navigate("/")}>Cerrar</button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ===== HEADER ===== */}
      <motion.header
        className="movie-header"
        style={{ backgroundImage: `url(${posterUrl})` }}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      >
        <div className="overlay">
          <h1>{pelicula.title ?? detalleFuncion.Pelicula}</h1>
          <p>
            Sala {detalleFuncion.Sala} ·{" "}
            {new Date(detalleFuncion.FechaHora).toLocaleString("es-ES", {
              weekday: "long",
              day: "numeric",
              month: "long",
              hour: "2-digit",
              minute: "2-digit"
            })}
          </p>
          <span className="classification">
            {pelicula.classification ?? detalleFuncion.Clasificacion}
          </span>
        </div>
      </motion.header>

      <div className="body">
        {/* ===== PANEL IZQUIERDO: RESUMEN ===== */}
        <motion.section
          className="summary-card glassmorphism"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2, duration: 0.7 }}
        >
          <div className="summary-header">
            <h2>Resumen</h2>
            <div className="countdown">{mm}:{ss}</div>
          </div>
          <div className="summary-item">
            <span>Boletos ({(seatLabels.length || selectedSeats.length)})</span>
            <span>L {totalBoletos.toFixed(2)}</span>
          </div>
          <ul className="detail-list">
            {(seatLabels.length > 0 ? seatLabels : selectedSeats).map(renderAsiento)}
          </ul>
          {selectedFood.length > 0 && (
            <>
              <div className="summary-item">
                <span>Snacks</span>
                <span>L {totalComida.toFixed(2)}</span>
              </div>
              <ul className="detail-list">
                {selectedFood.map((item, i) => {
                  const name = item.name ?? item.Nombre;
                  const qty = Number(item.quantity ?? item.Cantidad);
                  const pr = Number(item.price ?? item.Precio);
                  return (
                    <li key={i}>
                      {name} x{qty} — L {(pr * qty).toFixed(2)}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
          <div className="summary-total">
            <strong>Total:</strong> L {totalLempiras.toFixed(2)} / ${totalUSD} USD
          </div>
        </motion.section>

        {/* ===== PANEL DERECHO: OPCIÓN DE PAGO ===== */}
        <motion.section
          className="payment-section glassmorphism"
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4, duration: 0.7 }}
        >
          <div className="pay-tabs">
            <button
              className={payWith === "tarjeta" ? "active" : ""}
              onClick={() => setPayWith("tarjeta")}
            >
              Tarjeta de crédito
            </button>
            <button
              className={payWith === "paypal" ? "active" : ""}
              onClick={() => setPayWith("paypal")}
            >
              PayPal
            </button>
          </div>

          {/* Formulario tarjeta */}
          {payWith === "tarjeta" && (
            <motion.form
              className="payment-form"
              onSubmit={handleSubmit}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.6 }}
            >
              <h2>Datos personales</h2>
              <div className="row">
                <div className="field">
                  <label>Nombre</label>
                  <input
                    name="nombre"
                    value={form.nombre}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="field">
                  <label>Apellido</label>
                  <input
                    name="apellido"
                    value={form.apellido}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="field full">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="row align-center">
                <div className="field club-card">
                  <label>Tarjeta Club Cine</label>
                  <input
                    name="club"
                    value={form.club}
                    onChange={handleChange}
                  />
                </div>
                <button
                  type="button"
                  className="btn-coupon"
                  onClick={() => alert("Cupón")}
                >
                  CUPÓN
                </button>
              </div>
              <h2>Pago</h2>
              <div className="toggle">
                <label>
                  <input
                    type="checkbox"
                    checked={usePoints}
                    onChange={() => setUsePoints(p => !p)}
                  />
                  Usar puntos
                </label>
              </div>
              <div className="field full">
                <label>Tarjeta de crédito</label>
                <div className="card-inputs" style={{ display: "flex", gap: 8 }}>
                  <div style={{ flex: 2, display: "flex", flexDirection: "column" }}>
                    <label className="sub-label">Número de tarjeta</label>
                    <input
                      name="tarjeta"
                      placeholder="XXXX XXXX XXXX XXXX"
                      value={form.tarjeta}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                    <label className="sub-label">Vencimiento</label>
                    <input
                      name="vencimiento"
                      placeholder="MM/YY"
                      value={form.vencimiento}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                    <label className="sub-label">CVV</label>
                    <input
                      name="cvv"
                      placeholder="CVV"
                      value={form.cvv}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>
                <div className="card-icons">💳 Visa · Mastercard</div>
              </div>
              <div className="buttons">
                <button
                  type="button"
                  className="btn-back"
                  onClick={() => navigate(-1)}
                  disabled={loading}
                >
                  ← Volver
                </button>
                <button
                  type="submit"
                  className="btn-confirm"
                  disabled={loading}
                >
                  {loading ? "Procesando..." : `Pagar L ${totalLempiras.toFixed(2)}`}
                </button>
              </div>
            </motion.form>
          )}

          {/* PayPal */}
          {payWith === "paypal" && (
            <motion.div
              style={{ marginTop: 18, marginBottom: 18 }}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <PayPalScriptProvider options={{
                "client-id": "AV1ouEROhun7EgpAWwHLNJXo-ewqCr0k_GqAAOFdTMUleYtnwEGMlEur7awI_MEhK4lcwaR3vzbuv0hM",
                currency: "USD"
              }}>
                <PayPalButtons
                  style={{ layout: "vertical", color: "blue", shape: "pill", label: "paypal" }}
                  forceReRender={[totalUSD]}
                  createOrder={(data, actions) => {
                    return actions.order.create({
                      purchase_units: [{
                        amount: { value: totalUSD }
                      }]
                    });
                  }}
                  onApprove={async (data, actions) => {
                    await actions.order.capture();
                    setShowSuccess(true);
                    await realizarCompra();
                  }}
                  onError={(err) => {
                    alert("Ocurrió un error con PayPal: " + err);
                  }}
                />
              </PayPalScriptProvider>
            </motion.div>
          )}
        </motion.section>
      </div>
    </motion.div>
  );
}
