import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getPopularMovies } from "../services/moviesApi";

function Cartelera() {
  const [peliculas, setPeliculas] = useState([]);

  useEffect(() => {
    getPopularMovies().then(setPeliculas);
  }, []);

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Cartelera</h1>
      <div style={{ display: "flex", flexWrap: "wrap", gap: "1.5rem" }}>
        {peliculas.map((peli) => (
          <Link
            to={`/pelicula/${peli.id}`}
            key={peli.id}
            style={{ textDecoration: "none", color: "inherit" }}
          >
            <div style={{
              width: 200,
              background: "#eee",
              borderRadius: 8,
              overflow: "hidden",
              textAlign: "center",
              boxShadow: "0 2px 10px #0002"
            }}>
              <img
                src={`https://image.tmdb.org/t/p/w300${peli.poster_path}`}
                alt={peli.title}
                style={{ width: "100%" }}
              />
              <div style={{ padding: "0.5rem" }}>
                <h3 style={{ fontSize: "1rem", margin: "0.5rem 0" }}>{peli.title}</h3>
                <p style={{ margin: 0 }}>⭐ {peli.vote_average}</p>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

export default Cartelera;
