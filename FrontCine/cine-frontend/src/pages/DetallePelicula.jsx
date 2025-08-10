import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HorariosDisponibles from "../components/HorariosDisponibles";

const API_KEY = "05c9528255ffa6fb3a9efa3353af15da";
const BACKEND_URL = "https://localhost:44342";

// Variantes para animaciones
const containerVariants = {
  hidden: { opacity: 0, scale: 0.97 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { delayChildren: 0.13, staggerChildren: 0.13 }
  }
};
const itemVariants = {
  hidden: { opacity: 0, y: 38 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { type: "spring", stiffness: 88, damping: 18 }
  }
};

function DetallePelicula() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [pelicula, setPelicula] = useState(null);
  const [funciones, setFunciones] = useState([]);

  useEffect(() => {
    fetch(`https://api.themoviedb.org/3/movie/${id}?api_key=${API_KEY}&language=es-ES`)
      .then(res => res.json())
      .then(setPelicula);

    fetch(`${BACKEND_URL}/api/funciones/por-pelicula-externa?idExterna=${id}`)
      .then(res => res.json())
      .then(setFunciones);
  }, [id]);

  if (!pelicula)
    return (
      <p style={{ color: "#be4da2", textAlign: "center", margin: "60px 0", fontSize: 22 }}>
        Cargando...
      </p>
    );

  return (
    <div style={{
      maxWidth: 1100,
      margin: "0 auto",
      padding: 32,
      minHeight: "90vh",
      position: "relative",
    }}>
      {/* ESTILOS IN-LINE */}
      <style>{`
        .cine-bg {
          position: fixed;
          top: 0; left: 0; width: 100vw; height: 100vh;
          z-index: -1;
          background: radial-gradient(ellipse 60% 60% at 20% 50%, #ff72b499 0%, transparent 80%),
                      radial-gradient(ellipse 40% 40% at 80% 50%, #49bbfc66 0%, transparent 85%),
                      #18181b;
          animation: bgmove 11s ease-in-out infinite alternate;
        }
        @keyframes bgmove {
          0% { background-position: 20% 50%, 80% 50%; }
          100% { background-position: 18% 54%, 83% 46%; }
        }
        .detalle-glass {
          background: rgba(31,30,43,0.95);
          box-shadow: 0 8px 42px #be4da278, 0 4px 28px #0008;
          border-radius: 28px;
          backdrop-filter: blur(22px) brightness(0.99);
          border: 2px solid #ffffff18;
          position: relative;
        }
        .detalle-img {
          box-shadow: 0 6px 40px #ff72b4b8, 0 1px 12px #0008;
          border-radius: 1.3em;
          transition: box-shadow .33s, filter .22s, transform .26s;
          filter: brightness(1.08) saturate(1.19);
          position: relative;
          z-index: 3;
        }
        .glow-title {
          color: #fff;
          font-size: 2.6rem;
          font-weight: 900;
          text-shadow: 0 0 22px #ff72b4cc, 0 2px 10px #be4da2bb, 0 1px 1px #fff7;
          letter-spacing: 0.017em;
        }
        .badge {
          display: inline-block;
          background: linear-gradient(90deg,#ffd600,#ffe7a7);
          color: #18181b;
          font-weight: bold;
          border-radius: 999px;
          padding: 0.17em 1em;
          font-size: 1.12em;
          box-shadow: 0 2px 10px #ffd60045;
          margin-bottom: 12px;
        }
        .cine-back-btn {
          position: absolute;
          left: -44px;
          top: 40px;
          z-index: 20;
          background: rgba(255,255,255,0.27);
          box-shadow: 0 4px 24px #18181b55, 0 1px 10px #ff72b442;
          border: none;
          color: #be4da2;
          font-size: 1.9em;
          padding: 0.28em 0.62em 0.33em 0.52em;
          border-radius: 100px;
          cursor: pointer;
          font-weight: bold;
          backdrop-filter: blur(12px);
          transition: background 0.15s, color 0.15s, box-shadow .18s, transform .16s;
        }
        .cine-back-btn:hover {
          background: linear-gradient(90deg, #ff72b4cc, #be4da2dd 85%);
          color: #fff;
          transform: scale(1.10) rotate(-7deg);
          box-shadow: 0 8px 30px #ff72b488, 0 2px 10px #18181b44;
        }
        .detalle-flex {
          display: flex;
          gap: 40px;
          align-items: flex-start;
        }
        @media (max-width: 850px) {
          .detalle-flex { flex-direction: column; align-items: center; gap: 22px;}
          .detalle-img { margin-bottom: 28px; }
          .cine-back-btn { left: 10px; top: 15px;}
        }
        @media (max-width: 600px) {
          .detalle-glass { padding: 14px 3vw 18px 3vw !important;}
        }
      `}</style>

      <div className="cine-bg"></div>

      {/* Botón de regreso */}
      <motion.button
        className="cine-back-btn"
        initial={{ x: -28, opacity: 0, scale: 0.7 }}
        animate={{ x: 0, opacity: 1, scale: 1 }}
        transition={{ duration: 0.55, delay: 0.1, type: "spring", stiffness: 70 }}
        onClick={() => navigate(-1)}
        title="Regresar"
      >
        ←
      </motion.button>

      <motion.div
        className="detalle-glass"
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        style={{ padding: "40px 34px", position: "relative", overflow: "visible" }}
      >
        <div className="detalle-flex">
          <motion.img
            src={`https://image.tmdb.org/t/p/w500${pelicula.poster_path}`}
            alt={pelicula.title}
            className="detalle-img"
            variants={itemVariants}
            whileHover={{
              scale: 1.13,
              boxShadow: "0 0px 110px 22px #ff72b4ee, 0 12px 56px #18181b77",
              rotate: -2
            }}
            whileTap={{
              scale: 1.02,
              boxShadow: "0 0px 60px 10px #be4da2cc, 0 2px 22px #18181b44",
              rotate: 0
            }}
            style={{ width: 270, cursor: "pointer" }}
          />
          <motion.div variants={itemVariants} style={{ flex: 1 }}>
            <motion.h1 className="glow-title" variants={itemVariants}>{pelicula.title}</motion.h1>
            <motion.span className="badge" variants={itemVariants}>⭐ {pelicula.vote_average}</motion.span>
            <motion.p
              style={{ color: "#ce91ff", margin: "10px 0 0 0" }}
              variants={itemVariants}
            >
              <b>Géneros:</b> {pelicula.genres.map(g => g.name).join(", ")}
            </motion.p>
            <motion.p
              style={{ color: "#ffc7fa", margin: "7px 0" }}
              variants={itemVariants}
            >
              <b>Duración:</b> {pelicula.runtime} min
            </motion.p>
            <motion.p
              style={{ color: "#a5e0ff", margin: "7px 0" }}
              variants={itemVariants}
            >
              <b>Fecha de estreno:</b> {pelicula.release_date}
            </motion.p>
            <motion.p
              style={{
                color: "#e3e3e3",
                margin: "16px 0 0 0",
                fontSize: "1.18em",
                lineHeight: 1.5
              }}
              variants={itemVariants}
              transition={{ delay: 0.18 }}
            >
              <b>Sinopsis:</b> {pelicula.overview}
            </motion.p>
          </motion.div>
        </div>
        {/* Horarios y reserva */}
        <motion.div
          variants={itemVariants}
          transition={{ delay: 0.11 }}
          style={{ marginTop: 54 }}
        >
          <HorariosDisponibles funciones={funciones} />
        </motion.div>
      </motion.div>
    </div>
  );
}

export default DetallePelicula;
