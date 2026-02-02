import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error("API Error:", error.response?.status, error.message);
    return Promise.reject(error);
  },
);

export const testApiConnection = () => {
  return api.get("/imdb/top250");
};

export const fetchIMDbTop250 = () => {
  return api.get("/imdb/top250");
};

export const fetchMovieDetails = (imdbId) => {
  return api.get(`/imdb/movie/${imdbId}`);
};

export const searchIMDbMovies = (query) => {
  return api.get(`/imdb/search?q=${encodeURIComponent(query)}`);
};

export const fetchMovies = () => {
  return api.get("/movies");
};

export const searchMovies = (query) => {
  return api.get(`/movies/search?q=${encodeURIComponent(query)}`);
};

export const addMovie = (movieData) => {
  return api.post("/movies", movieData);
};

export const updateMovie = (id, movieData) => {
  return api.put(`/movies/${id}`, movieData);
};

export const deleteMovie = (id) => {
  return api.delete(`/movies/${id}`);
};

export const loginUser = (credentials) => {
  return api.post("/auth/login", credentials);
};

export const registerUser = (userData) => {
  return api.post("/auth/register", userData);
};

export default api;
