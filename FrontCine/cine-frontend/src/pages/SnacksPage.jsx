// src/pages/SnacksPage.jsx
import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "../components/SelectorSnacks.css"; // Ajusta la ruta si es necesario

export default function SnacksPage() {
  const navigate  = useNavigate();
  const { state: incoming = {} } = useLocation();

  const {
    pelicula       = {},
    detalleFuncion = {},
    selectedSeats  = [],
    seatLabels     = [],
    poster         = "",
    ticketCost     = 0
  } = incoming;

  const idFuncion = detalleFuncion.Id || detalleFuncion.id || detalleFuncion.FuncionId || detalleFuncion.funcionId;

  const detalleFuncionConId = {
    ...detalleFuncion,
    Id: idFuncion
  };

  const snacksList = [
    { Id: 1, Nombre: "Palomitas de maíz", Precio: 50, Thumb: "https://i.pinimg.com/736x/7d/9f/05/7d9f051e7f90d96acf3f25656661e4f1.jpg" },
    { Id: 2, Nombre: "Nachos con queso", Precio: 65, Thumb: "https://img.freepik.com/fotos-premium/ilustracion-dibujos-animados-plato-nachos-queso-aceitunas-generativa-ai_1034068-17739.jpg" },
    { Id: 3, Nombre: "Hot Dog", Precio: 55, Thumb: "https://tse4.mm.bing.net/th/id/OIP.3gMq7KezqedM87p924E6GQAAAA?rs=1&pid=ImgDetMain&o=7&rm=3" },
    { Id: 4, Nombre: "Refresco gigante", Precio: 45, Thumb: "https://img.freepik.com/fotos-premium/arte-dibujos-animados-ilustracion-refresco_826849-2545.jpg?w=2000" },
    { Id: 5, Nombre: "Dulces surtidos", Precio: 40, Thumb: "https://static.vecteezy.com/system/resources/previews/014/318/722/original/holiday-candy-icon-cartoon-style-vector.jpg" },
    { Id: 6, Nombre: "Pretzel suave", Precio: 60, Thumb: "https://images.vexels.com/media/users/3/153907/isolated/preview/933aae8a45a11b2a848af1360b769113-dibujo-de-pretzel-suave.png" },
    { Id: 7, Nombre: "Cono de helado", Precio: 35, Thumb: "https://img.freepik.com/vector-premium/ilustracion-vector-helado_605553-17.jpg?w=2000" },
    { Id: 8, Nombre: "Churros", Precio: 45, Thumb: "https://tse1.mm.bing.net/th/id/OIP.gUPBRZZffk8XE_XBus-mrQHaHa?rs=1&pid=ImgDetMain&o=7&rm=3" },
    { Id: 9, Nombre: "Combo familiar", Precio: 280, Thumb: "https://th.bing.com/th/id/R.18324bbbac25b9ab48f44142bb2b403d?rik=t2lekmTgakuRfQ&riu=http%3a%2f%2fstatic8.depositphotos.com%2f1077687%2f1062%2fv%2f950%2fdepositphotos_10622859-Cine-fast-food-combo.jpg&ehk=FWWRBAWcMEHMcDcjPg34hi8CE0R4GO6sZN%2fpHTsU1yM%3d&risl=&pid=ImgRaw&r=0" }
  ];

  const [cantidadesSnacks, setCantidadesSnacks] = useState({});

  useEffect(() => {
    const init = {};
    snacksList.forEach(s => init[s.Id] = 0);
    setCantidadesSnacks(init);
  }, []);

  const cambiar = (id, delta) => {
    setCantidadesSnacks(prev => {
      const nueva = Math.max(0, (prev[id] || 0) + delta);
      return { ...prev, [id]: nueva };
    });
  };

  const snackCost = snacksList.reduce(
    (sum, s) => sum + (cantidadesSnacks[s.Id] || 0) * s.Precio,
    0
  );

  const handleContinue = () => {
    if (!idFuncion) {
      alert("Error: No se encontró el Id de la función para la compra. Vuelve a seleccionar tus asientos.");
      return;
    }
    const selectedFood = snacksList
      .filter(s => cantidadesSnacks[s.Id] > 0)
      .map(s => ({
        id:       s.Id,
        name:     s.Nombre,
        price:    s.Precio,
        quantity: cantidadesSnacks[s.Id]
      }));

    const bookingData = {
      pelicula,
      detalleFuncion: detalleFuncionConId,
      selectedSeats,
      seatLabels,
      selectedFood,
      poster,
      ticketCost,
      snackCost
    };

    localStorage.setItem("bookingData", JSON.stringify(bookingData));
    navigate("/pago", { state: bookingData });
  };

  // Botón de regreso
  const handleBack = () => navigate(-1);

  return (
    <div className="snacks-container">
      <button
        className="snacks-back-btn"
        onClick={handleBack}
        title="Volver"
      >
        ← Regresar
      </button>
      <h2 className="snacks-title">
        <span role="img" aria-label="snack">🍿</span> Elige tus snacks <span role="img" aria-label="snack">🥤</span>
      </h2>

      <div className="snacks-list">
        {snacksList.map((s) => (
          <div className="snack-card" key={s.Id}>
            <img className="snack-thumb" src={s.Thumb} alt={s.Nombre} />
            <div className="snack-info">
              <div className="snack-title">{s.Nombre}</div>
              <div className="snack-price">L{s.Precio.toFixed(2)}</div>
            </div>
            <div className="snack-qty-controls">
              <button
                className="snack-btn snack-btn-less"
                onClick={() => cambiar(s.Id, -1)}
                disabled={cantidadesSnacks[s.Id] === 0}
                aria-label="Quitar uno"
                title="Quitar uno"
              >
                <span role="img" aria-label="menos">➖</span>
              </button>
              <span className="snack-qty">{cantidadesSnacks[s.Id]}</span>
              <button
                className="snack-btn snack-btn-more"
                onClick={() => cambiar(s.Id, +1)}
                aria-label="Agregar uno"
                title="Agregar uno"
              >
                <span role="img" aria-label="más">➕</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="snacks-total">
        Total snacks: <b>L{snackCost.toFixed(2)}</b>
      </div>

      <button
        className="snacks-continue-btn"
        onClick={handleContinue}
        // ¡Quitar el disabled!
      >
        Siguiente: Pago
      </button>
    </div>
  );
}
