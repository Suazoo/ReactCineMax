const API_KEY = "05c9528255ffa6fb3a9efa3353af15da"; // <-- pega aquí tu key real
const BASE_URL = "https://api.themoviedb.org/3";

export async function getPopularMovies() {
  const res = await fetch(`${BASE_URL}/movie/now_playing?api_key=${API_KEY}&language=es-ES&page=1`);
  const data = await res.json();
  return data.results; // Devuelve un array de películas
}
