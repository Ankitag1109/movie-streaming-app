import React, { useState, useEffect } from "react";
import {
  Container,
  Grid,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Card,
  CardContent,
  CardMedia,
  Typography,
  CircularProgress,
  Alert,
  Button,
  Box,
  Chip,
  Rating,
  IconButton,
  Pagination,
  Stack,
} from "@mui/material";
import { Link } from "react-router-dom";
import FavoriteIcon from "@mui/icons-material/Favorite";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import SearchIcon from "@mui/icons-material/Search";
import movieService from "../services/movieService";

const MoviesPage = () => {
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [minRating, setMinRating] = useState(0);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [page, setPage] = useState(1);
  const itemsPerPage = 12;

  const genres = [
    "Action",
    "Drama",
    "Comedy",
    "Thriller",
    "Sci-Fi",
    "Romance",
    "Crime",
    "Adventure",
    "Fantasy",
    "Horror",
  ];

  useEffect(() => {
    fetchMovies();
  }, []);

  useEffect(() => {
    filterMovies();
  }, [searchTerm, sortBy, minRating, selectedGenres, movies]);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      setError(null);

      const moviesData = await movieService.getIMDbTop250();

      console.log("Movies data received:", moviesData);

      if (Array.isArray(moviesData) && moviesData.length > 0) {
        setMovies(moviesData);
        setFilteredMovies(moviesData);
        console.log(`Loaded ${moviesData.length} real movies from IMDb`);
      } else {
        throw new Error("No movies data received from API");
      }
    } catch (err) {
      console.error("Failed to fetch real movies:", err);
      setError(
        err.message ||
          "Failed to fetch movies from IMDb. Please check your backend server.",
      );
      setMovies([]);
      setFilteredMovies([]);
    } finally {
      setLoading(false);
    }
  };

  const filterMovies = () => {
    if (!Array.isArray(movies) || movies.length === 0) {
      setFilteredMovies([]);
      return;
    }

    let filtered = [...movies];

    if (searchTerm) {
      filtered = filtered.filter((movie) =>
        movie.title.toLowerCase().includes(searchTerm.toLowerCase()),
      );
    }

    filtered = filtered.filter((movie) => movie.rating >= minRating);

    if (selectedGenres.length > 0) {
      filtered = filtered.filter((movie) => {
        const movieGenres = Array.isArray(movie.genre)
          ? movie.genre
          : movie.genre
            ? [movie.genre]
            : [];

        return selectedGenres.some((selectedGenre) =>
          movieGenres.some((movieGenre) =>
            movieGenre.toLowerCase().includes(selectedGenre.toLowerCase()),
          ),
        );
      });
    }

    filtered.sort((a, b) => {
      if (sortBy === "rating") {
        return b.rating - a.rating;
      } else if (sortBy === "year") {
        return b.year - a.year;
      } else if (sortBy === "title") {
        return a.title.localeCompare(b.title);
      } else if (sortBy === "rank") {
        return a.rank - b.rank;
      }
      return a.rank - b.rank;
    });

    setFilteredMovies(filtered);
    setPage(1);
  };

  const paginatedMovies = Array.isArray(filteredMovies)
    ? filteredMovies.slice((page - 1) * itemsPerPage, page * itemsPerPage)
    : [];

  if (loading) {
    return (
      <Container
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          minHeight: "80vh",
        }}
      >
        <Box textAlign="center">
          <CircularProgress
            size={60}
            thickness={4}
            sx={{ color: "#667eea", mb: 2 }}
          />
          <Typography variant="h6" color="text.secondary">
            Loading real movies from IMDb...
          </Typography>
        </Box>
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Alert severity="info" sx={{ mb: 2 }}>
          Make sure your backend server is running at http://localhost:5000
        </Alert>
        <Button
          onClick={fetchMovies}
          variant="contained"
          startIcon={<SearchIcon />}
          sx={{
            background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            "&:hover": {
              background: "linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)",
            },
          }}
        >
          Retry Fetching Real Data
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography
          variant="h3"
          fontWeight="bold"
          gutterBottom
          sx={{ color: "#2d3748" }}
        >
          IMDb Top 250 Movies (Real Data)
        </Typography>
        <Typography variant="h6" color="text.secondary" gutterBottom>
          {movies.length > 0
            ? `Loaded ${movies.length} real movies from IMDb`
            : "Fetching real data from IMDb..."}
        </Typography>
      </Box>

      {/* Rest of your UI code... */}
      {/* [Paste all the UI code from line 135 to the end of your previous MoviesPage.js] */}
    </Container>
  );
};

export default MoviesPage;
