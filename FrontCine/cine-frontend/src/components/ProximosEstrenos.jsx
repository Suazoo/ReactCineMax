import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, EffectCoverflow, Pagination } from "swiper/modules";
import "swiper/css";
import "swiper/css/autoplay";
import "swiper/css/navigation";
import "swiper/css/pagination";
import "swiper/css/effect-coverflow";

// Puedes personalizar aún más con CSS propio abajo

const API_KEY = "05c9528255ffa6fb3a9efa3353af15da";

function ProximosEstrenos() {
  const [peliculas, setPeliculas] = useState([]);
  const [peliculasConDuracion, setPeliculasConDuracion] = useState([]);

  useEffect(() => {
    fetch(`https://api.themoviedb.org/3/movie/upcoming?api_key=${API_KEY}&language=es-ES&page=1`)
      .then(res => res.json())
      .then(data => setPeliculas(data.results || []));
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

  if (!peliculasConDuracion.length)
    return (
      <p className="p-8 text-lg text-white text-center">Cargando próximos estrenos...</p>
    );

  return (
    <section className="w-full bg-[#18181b] py-10">
      <h2 className="text-3xl font-extrabold mb-7 px-4 text-pink-500 drop-shadow-lg text-center">
        Próximos Estrenos
      </h2>
      <style>
        {`
        .swiper-button-next, .swiper-button-prev {
          color: #ff57a4;
          background: #232336bb;
          border-radius: 999px;
          width: 52px;
          height: 52px;
          box-shadow: 0 3px 12px #0002;
          top: 44%;
          transition: background 0.18s;
        }
        .swiper-button-next:hover, .swiper-button-prev:hover {
          background: #ff57a4;
          color: #fff;
        }
        .swiper-pagination-bullet {
          background: #548df8ff;
          opacity: 1;
        }
        .swiper-pagination-bullet-active {
          background: #ff57a4;
        }
        `}
      </style>
      <div className="px-2 relative max-w-7xl mx-auto">
        <Swiper
          modules={[Autoplay, Navigation, EffectCoverflow, Pagination]}
          spaceBetween={30}
          centeredSlides={true}
          slidesPerView={2}
          autoplay={{
            delay: 2200,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
          }}
          navigation
          loop={true}
          grabCursor={true}
          pagination={{ clickable: true }}
          effect="coverflow"
          coverflowEffect={{
            rotate: 30,
            stretch: 0,
            depth: 130,
            modifier: 1.2,
            slideShadows: true,
          }}
          breakpoints={{
            350: { slidesPerView: 2 },
            500: { slidesPerView: 3 },
            768: { slidesPerView: 4 },
            1024: { slidesPerView: 5 },
          }}
          className="w-full"
        >
          {peliculasConDuracion.map((peli) => (
            <SwiperSlide key={peli.id} className="py-5">
              <Link to={`/pelicula/${peli.id}`} className="group block h-full">
                <div
                  className="
                    bg-[#232336] rounded-xl shadow-lg transition duration-300 overflow-hidden relative h-full
                    hover:-translate-y-2 hover:scale-105 hover:shadow-pink-700/70
                    hover:ring-2 hover:ring-pink-600
                  "
                  style={{ minHeight: 340, boxShadow: "0 3px 18px 0 #0e1018" }}
                >
                  <img
                    src={`https://image.tmdb.org/t/p/w300${peli.poster_path}`}
                    alt={peli.title}
                    className="w-full h-56 object-cover transition duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 rounded-xl pointer-events-none opacity-0 group-hover:opacity-40 group-hover:bg-pink-500 transition-all duration-300"></div>
                  <div className="px-3 py-2 text-center">
                    <h3
                      className="
                        text-pink-400 font-semibold text-[15px] mb-1 truncate
                        transition-colors duration-200 group-hover:text-yellow-400"
                    >
                      {peli.title}
                    </h3>
                    <div className="flex justify-center items-center text-yellow-300 font-semibold mb-1 text-sm">
                      <span className="mr-1 group-hover:scale-125 transition-transform duration-200">
                        ⭐
                      </span>
                      {peli.vote_average}
                    </div>
                    {peli.release_date && (
                      <div className="text-blue-300 text-xs mt-1">
                        Estreno: {peli.release_date}
                      </div>
                    )}
                    {peli.runtime && (
                      <div className="text-sky-300 text-xs">
                        Duración: {peli.runtime} min
                      </div>
                    )}
                  </div>
                </div>
              </Link>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </section>
  );
}

export default ProximosEstrenos;
