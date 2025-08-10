import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Cartelera from "./pages/Cartelera";
import DetallePelicula from "./pages/DetallePelicula";
import PagoPage from "./pages/PagoPage";
import SelectorAsientos from "./components/SelectorAsientos";
import SnacksPage from "./pages/SnacksPage";



import EntradasPage from "./pages/EntradasPage";

function App() {
  return (
    // Fondo oscuro global, ocupa toda la pantalla
    <div className="bg-[#18181b] min-h-screen w-full">
      <Navbar />
      {/* Contenedor centrado y ancho limitado */}
      <div className="max-w-6xl mx-auto px-4 py-6">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cartelera" element={<Cartelera />} />
          <Route path="/pelicula/:id" element={<DetallePelicula />} />
          <Route path="/pago" element={<PagoPage />} />
          <Route path="/pago/:idFuncion" element={<PagoPage />} />
          <Route path="/asientos/:idFuncion" element={<SelectorAsientos />} />
          <Route path="/snacks" element={<SnacksPage />} />

          <Route path="/entradas/:idFuncion" element={<EntradasPage />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
