import { useNavigate } from "react-router-dom";

function HorariosDisponibles({ funciones }) {
  const navigate = useNavigate();

  const agruparPorSala = (funciones) => {
    const agrupadas = {};
    funciones.forEach(func => {
      const sala = func.Sala.Nombre;
      if (!agrupadas[sala]) agrupadas[sala] = [];
      agrupadas[sala].push(func);
    });
    return agrupadas;
  };

  const funcionesPorSala = agruparPorSala(funciones);

  return (
    <div className="bg-zinc-900 p-6 rounded-xl text-white">
      <h2 className="text-xl font-bold text-pink-400 mb-4">Horarios disponibles</h2>

      {Object.entries(funcionesPorSala).map(([nombreSala, funciones]) => (
        <div key={nombreSala} className="mb-4">
          <p className="capitalize text-pink-300 mb-1 font-semibold">{nombreSala}</p>
          <div className="flex gap-3 flex-wrap">
            {funciones.map(func => (
              <button
                key={func.FuncionId}
                onClick={() =>
                  navigate(`/entradas/${func.FuncionId}`, {
                    state: {
                      detalleFuncion: {
                        ...func,
                        Id: func.FuncionId   // 🔥 Se asegura que el ID siempre esté en mayúscula y correcto
                      }
                    }
                  })
                }
                className="bg-pink-600 hover:bg-pink-500 text-white px-4 py-1 rounded shadow-md transition font-semibold"
                style={{ color: "white" }}
              >
                {new Date(func.FechaHora).toLocaleTimeString("es-ES", {
                  hour: '2-digit',
                  minute: '2-digit',
                  hour12: false
                })}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default HorariosDisponibles;
