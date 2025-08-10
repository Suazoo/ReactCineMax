import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

const API_KEY = "05c9528255ffa6fb3a9efa3353af15da";

// Variantes para animación stagger (entrada de tarjetas)
const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.11,
      delayChildren: 0.23
    }
  }
};

const cardVariants = {
  hidden: { opacity: 0, y: 48, scale: 0.88 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 110, damping: 13 }
  }
};

function CarteleraActual() {
  const [peliculas, setPeliculas] = useState([]);
  const [peliculasConDuracion, setPeliculasConDuracion] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`https://api.themoviedb.org/3/movie/now_playing?api_key=${API_KEY}&language=es-ES&page=1`)
      .then(res => res.json())
      .then(data => {
        setPeliculas(data.results || []);
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    async function fetchDetalles() {
      if (!peliculas.length) return;
      const detalles = await Promise.all(
        peliculas.map(async peli => {
          const res = await fetch(`https://api.themoviedb.org/3/movie/${peli.id}?api_key=${API_KEY}&language=es-ES`);
          const data = await res.json();
          return { ...peli, runtime: data.runtime };
        })
      );
      setPeliculasConDuracion(detalles);
    }
    fetchDetalles();
  }, [peliculas]);

  if (loading)
    return (
      <p className="p-8 text-lg text-gray-100 animate-pulse text-center">
        Cargando cartelera...
      </p>
    );

  return (
    <div className="py-10 px-2 md:px-8 min-h-screen bg-[#18181b] overflow-x-hidden">
      <style>{`
        .glass-card {
          background: rgba(36,38,55,0.93);
          backdrop-filter: blur(10px);
          border: 1.5px solid #ffffff12;
          position: relative;
          overflow: hidden;
        }
        .glass-card::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 18px;
          background: linear-gradient(120deg,#be4da255 60%,#e6498036 100%);
          opacity: 0.13;
          pointer-events: none;
        }
        .shine-img {
          position: absolute;
          top:0; left:0; right:0; bottom:0;
          background: linear-gradient(120deg, transparent 75%, #ffe7a799 100%);
          opacity: 0;
          transition: opacity 0.45s;
          border-radius: 14px;
          pointer-events: none;
          z-index: 2;
        }
        .group:hover .shine-img {
          opacity: 0.7;
          animation: shine-move 1.1s;
        }
        @keyframes shine-move {
          0% { background-position: -180% 0;}
          100% { background-position: 180% 0;}
        }
        .rating-badge {
          display: inline-block;
          background: linear-gradient(90deg,#ffd600,#ffe7a7);
          color: #1a202c;
          font-weight: bold;
          border-radius: 999px;
          padding: 0.19em 1em;
          font-size: 1.1em;
          box-shadow: 0 2px 10px #ffd60055;
          transition: transform .25s;
        }
        .group:hover .rating-badge { transform: scale(1.23) rotate(-5deg);}
        .ver-mas-btn {
          opacity: 0;
          pointer-events: none;
          position: absolute;
          bottom: 24px; left: 0; right: 0;
          margin: auto;
          width: 82%;
          transform: translateY(18px) scale(0.84);
          transition: all .32s cubic-bezier(.65,-0.13,.31,1.18);
          background: linear-gradient(90deg,#be4da2,#e64980 80%);
          color: #fff;
          font-weight: bold;
          border-radius: 1.5rem;
          font-size: 1rem;
          box-shadow: 0 2px 10px #be4da299;
        }
        .group:hover .ver-mas-btn {
          opacity: 1;
          pointer-events: auto;
          transform: translateY(0) scale(1.04);
          box-shadow: 0 4px 32px #be4da233;
        }
      `}</style>
      <h1 className="text-4xl font-extrabold mb-10 text-[#be4da2] drop-shadow-lg select-none text-center">
        Cartelera
      </h1>
      <motion.div
        className="flex flex-wrap gap-8 justify-center pb-8"
        variants={containerVariants}
        initial="hidden"
        animate="show"
      >
        <AnimatePresence>
          {peliculasConDuracion.map((peli, idx) => (
            <motion.div
              key={peli.id}
              variants={cardVariants}
              whileHover={{
                scale: 1.11,
                rotate: [0, 1.5, -1.5, 0],
                boxShadow: "0 0 60px #be4da2cc, 0 6px 36px #000c",
                zIndex: 6
              }}
              whileTap={{
                scale: 0.97,
                rotate: 0,
                boxShadow: "0 0 24px #be4da299, 0 3px 18px #000a"
              }}
              drag
              dragElastic={0.25}
              dragConstraints={{ left: -28, right: 28, top: -10, bottom: 10 }}
              className="group"
              style={{
                outline: "none"
              }}
            >
              <Link to={`/pelicula/${peli.id}`} className="no-underline">
                <div
                  className="glass-card w-[210px] rounded-2xl overflow-hidden text-center shadow-xl transition-all duration-300 flex flex-col relative"
                  style={{ minHeight: 390 }}
                >
                  <div className="shine-img" />
                  <img
                    src={`https://image.tmdb.org/t/p/w300${peli.poster_path}`}
                    alt={peli.title}
                    className="w-full h-[300px] object-cover rounded-t-2xl group-hover:scale-110 transition-transform duration-300"
                  />
                  <div className="p-3 flex flex-col flex-1">
                    <h3 className="text-base font-bold my-2 text-white drop-shadow line-clamp-2 min-h-[2.6em]">
                      {peli.title}
                    </h3>
                    <p className="rating-badge mx-auto mb-2">
                      <span role="img" aria-label="star">⭐</span>
                      {peli.vote_average}
                    </p>
                    {peli.runtime && (
                      <div className="text-gray-300 text-xs mt-1">Duración: {peli.runtime} min</div>
                    )}
                  </div>
                  <button
                    className="ver-mas-btn"
                    tabIndex={-1}
                    aria-label={`Ver detalles de ${peli.title}`}
                    type="button"
                  >
                    Ver detalles
                  </button>
                </div>
              </Link>
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}

export default CarteleraActual;
