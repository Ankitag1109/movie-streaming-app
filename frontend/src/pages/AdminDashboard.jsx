import React, { useState, useEffect, useContext } from "react";
import {
  Box,
  Paper,
  Typography,
  Container,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TablePagination,
  IconButton,
  Button,
  TextField,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Alert,
  Snackbar,
  LinearProgress,
  Avatar,
  Tooltip,
  Menu,
  MenuItem,
  Divider,
  Card,
  CardContent,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  Rating,
  FormHelperText,
  Switch,
  FormControlLabel,
  Fab,
  useTheme,
} from "@mui/material";
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Sort as SortIcon,
  Visibility as ViewIcon,
  Movie as MovieIcon,
  People as PeopleIcon,
  Star as StarIcon,
  ExitToApp as LogoutIcon,
  Refresh as RefreshIcon,
  TrendingUp as TrendingUpIcon,
  ArrowBack as ArrowBackIcon,
  AdminPanelSettings as AdminIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  MoreVert as MoreIcon,
  Warning as WarningIcon,
  Brightness4 as DarkModeIcon,
  Brightness7 as LightModeIcon,
} from "@mui/icons-material";
import { AuthContext } from "../context/AuthContext";
import { useThemeMode } from "../context/ThemeContext";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./AdminDashboard.css";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "http://localhost:5000/api";

const mockMovies = [
  {
    _id: "1",
    title: "Inception",
    description:
      "A thief who steals corporate secrets through dream-sharing technology.",
    rating: 8.8,
    releaseYear: 2010,
    duration: 148,
    genre: ["Action", "Sci-Fi", "Thriller"],
    director: "Christopher Nolan",
    cast: ["Leonardo DiCaprio", "Joseph Gordon-Levitt", "Ellen Page"],
    posterUrl:
      "https://image.tmdb.org/t/p/w500/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=YoHD9XEInc0",
    imdbId: "tt1375666",
    isFeatured: true,
    createdAt: "2024-01-15T10:30:00.000Z",
  },
  {
    _id: "2",
    title: "The Shawshank Redemption",
    description: "Two imprisoned men bond over a number of years.",
    rating: 9.3,
    releaseYear: 1994,
    duration: 142,
    genre: ["Drama"],
    director: "Frank Darabont",
    cast: ["Tim Robbins", "Morgan Freeman", "Bob Gunton"],
    posterUrl:
      "https://image.tmdb.org/t/p/w500/q6y0Go1tsGEsmtFryDOJo3dEmqu.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=6hB3S9bIaco",
    imdbId: "tt0111161",
    isFeatured: true,
    createdAt: "2024-01-10T14:20:00.000Z",
  },
  {
    _id: "3",
    title: "The Dark Knight",
    description: "Batman faces the Joker, a criminal mastermind.",
    rating: 9.0,
    releaseYear: 2008,
    duration: 152,
    genre: ["Action", "Crime", "Drama"],
    director: "Christopher Nolan",
    cast: ["Christian Bale", "Heath Ledger", "Aaron Eckhart"],
    posterUrl:
      "https://image.tmdb.org/t/p/w500/qJ2tW6WMUDux911r6m7haRef0WH.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=EXeTwQWrcwY",
    imdbId: "tt0468569",
    isFeatured: true,
    createdAt: "2024-01-05T09:15:00.000Z",
  },
];

const AdminDashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const { mode, toggleTheme } = useThemeMode();
  const navigate = useNavigate();
  const theme = useTheme();

  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingDemoData, setUsingDemoData] = useState(false);

  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("createdAt");
  const [sortOrder, setSortOrder] = useState("desc");
  const [filterStatus, setFilterStatus] = useState("all");

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movieForm, setMovieForm] = useState({
    title: "",
    description: "",
    rating: 5.0,
    releaseYear: new Date().getFullYear(),
    duration: 120,
    genre: [],
    director: "",
    cast: [],
    posterUrl: "",
    trailerUrl: "",
    imdbId: "",
    isFeatured: false,
  });

  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const [stats, setStats] = useState({
    totalMovies: 0,
    featuredMovies: 0,
    avgRating: 0,
    recentAdditions: 0,
  });

  const [anchorEl, setAnchorEl] = useState(null);
  const [moreMenuAnchor, setMoreMenuAnchor] = useState(null);
  const [selectedMovieId, setSelectedMovieId] = useState(null);

  const [errors, setErrors] = useState({});

  const genreOptions = [
    "Action",
    "Adventure",
    "Animation",
    "Comedy",
    "Crime",
    "Documentary",
    "Drama",
    "Family",
    "Fantasy",
    "History",
    "Horror",
    "Music",
    "Mystery",
    "Romance",
    "Science Fiction",
    "TV Movie",
    "Thriller",
    "War",
    "Western",
    "Biography",
    "Film-Noir",
    "Musical",
    "Sport",
    "Superhero",
  ];

  useEffect(() => {
    fetchMovies();
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (mode === "dark") {
      root.setAttribute("data-theme", "dark");
      document.body.classList.add("dark-mode");
      document.body.classList.remove("light-mode");
    } else {
      root.setAttribute("data-theme", "light");
      document.body.classList.add("light-mode");
      document.body.classList.remove("dark-mode");
    }
  }, [mode]);

  useEffect(() => {
    let result = [...movies];

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (movie) =>
          movie.title.toLowerCase().includes(query) ||
          movie.description.toLowerCase().includes(query) ||
          movie.director.toLowerCase().includes(query) ||
          (movie.cast &&
            movie.cast.some((actor) => actor.toLowerCase().includes(query))) ||
          (movie.genre &&
            movie.genre.some((g) => g.toLowerCase().includes(query))),
      );
    }

    if (filterStatus === "featured") {
      result = result.filter((movie) => movie.isFeatured);
    } else if (filterStatus === "recent") {
      const oneMonthAgo = new Date();
      oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);
      result = result.filter(
        (movie) => new Date(movie.createdAt) > oneMonthAgo,
      );
    }

    result.sort((a, b) => {
      let aVal, bVal;

      switch (sortBy) {
        case "title":
          aVal = a.title.toLowerCase();
          bVal = b.title.toLowerCase();
          return sortOrder === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        case "rating":
          aVal = a.rating;
          bVal = b.rating;
          break;
        case "releaseYear":
          aVal = a.releaseYear;
          bVal = b.releaseYear;
          break;
        case "createdAt":
          aVal = new Date(a.createdAt);
          bVal = new Date(b.createdAt);
          break;
        default:
          return 0;
      }

      return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
    });

    setFilteredMovies(result);
    setPage(0);
    calculateStats(result);
  }, [movies, searchQuery, sortBy, sortOrder, filterStatus]);

  const fetchMovies = async () => {
    try {
      setLoading(true);
      setError(null);
      setUsingDemoData(false);

      const token = localStorage.getItem("token");

      console.log("Fetching movies from:", `${API_BASE_URL}/movies`);
      console.log("Token:", token ? "Present" : "Missing");

      try {
        const response = await axios.get(`${API_BASE_URL}/movies`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        console.log("Movies API response:", response.data);

        if (response.data && Array.isArray(response.data)) {
          setMovies(response.data);

          if (response.data.length > 0) {
            setSnackbar({
              open: true,
              message: `Successfully loaded ${response.data.length} movies`,
              severity: "success",
            });
          } else {
            setMovies(mockMovies);
            setUsingDemoData(true);
            setSnackbar({
              open: true,
              message: "Database empty. Using demo data.",
              severity: "info",
            });
          }
        } else {
          setMovies(mockMovies);
          setUsingDemoData(true);
          setSnackbar({
            open: true,
            message: "Using demo data",
            severity: "info",
          });
        }
      } catch (apiError) {
        console.log("API call failed, using mock data:", apiError.message);
        setMovies(mockMovies);
        setUsingDemoData(true);
        setSnackbar({
          open: true,
          message: "Using demo data (Backend not available)",
          severity: "info",
        });
      }
    } catch (err) {
      console.error("Error in fetchMovies:", err);
      setMovies(mockMovies);
      setUsingDemoData(true);
      setError("Failed to load movies. Using demo data.");
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (movieList = movies) => {
    const totalMovies = movieList.length;
    const featuredMovies = movieList.filter((movie) => movie.isFeatured).length;
    const avgRating =
      movieList.length > 0
        ? movieList.reduce((sum, movie) => sum + movie.rating, 0) /
          movieList.length
        : 0;

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const recentAdditions = movieList.filter(
      (movie) => new Date(movie.createdAt) > oneWeekAgo,
    ).length;

    setStats({
      totalMovies,
      featuredMovies,
      avgRating: parseFloat(avgRating.toFixed(1)),
      recentAdditions,
    });
  };

  const validateMovieForm = () => {
    const errors = {};

    if (!movieForm.title.trim()) {
      errors.title = "Title is required";
    }

    if (!movieForm.description.trim()) {
      errors.description = "Description is required";
    } else if (movieForm.description.length < 10) {
      errors.description = "Description must be at least 10 characters";
    }

    if (movieForm.rating < 0 || movieForm.rating > 10) {
      errors.rating = "Rating must be between 0 and 10";
    }

    const currentYear = new Date().getFullYear();
    if (
      movieForm.releaseYear < 1888 ||
      movieForm.releaseYear > currentYear + 5
    ) {
      errors.releaseYear = `Release year must be between 1888 and ${currentYear + 5}`;
    }

    if (movieForm.duration <= 0 || movieForm.duration > 600) {
      errors.duration = "Duration must be between 1 and 600 minutes";
    }

    if (movieForm.genre.length === 0) {
      errors.genre = "At least one genre is required";
    }

    if (!movieForm.director.trim()) {
      errors.director = "Director is required";
    }

    if (movieForm.cast.length === 0) {
      errors.cast = "At least one cast member is required";
    }

    if (!movieForm.posterUrl.trim()) {
      errors.posterUrl = "Poster URL is required";
    }

    return errors;
  };

  const handleAddMovie = async () => {
    const validationErrors = validateMovieForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setSnackbar({
        open: true,
        message: "Please fill all required fields correctly",
        severity: "error",
      });
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (usingDemoData || !token) {
        const newMovie = {
          _id: Date.now().toString(),
          ...movieForm,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        setMovies((prev) => [newMovie, ...prev]);

        setSnackbar({
          open: true,
          message: "Movie added successfully! (Demo Mode)",
          severity: "success",
        });
      } else {
        try {
          const movieData = {
            title: movieForm.title,
            description: movieForm.description,
            rating: parseFloat(movieForm.rating) || 5.0,
            releaseYear:
              parseInt(movieForm.releaseYear) || new Date().getFullYear(),
            duration: parseInt(movieForm.duration) || 120,
            genre: Array.isArray(movieForm.genre)
              ? movieForm.genre
              : [movieForm.genre],
            director: movieForm.director,
            cast: Array.isArray(movieForm.cast)
              ? movieForm.cast
              : movieForm.cast.split(",").map((c) => c.trim()),
            posterUrl: movieForm.posterUrl,
            trailerUrl: movieForm.trailerUrl || "",
            imdbId: movieForm.imdbId || "",
            isFeatured: movieForm.isFeatured || false,
          };

          console.log("Sending movie data:", movieData);

          const response = await axios.post(
            `${API_BASE_URL}/movies`,
            movieData,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            },
          );

          setMovies((prev) => [response.data, ...prev]);

          setSnackbar({
            open: true,
            message: "Movie added successfully!",
            severity: "success",
          });
        } catch (apiError) {
          console.error("API Error:", apiError.response?.data);

          let errorMessage = "Failed to add movie";
          if (apiError.response?.data?.error) {
            errorMessage = apiError.response.data.error;
          } else if (apiError.response?.data?.message) {
            errorMessage = apiError.response.data.message;
          }

          setSnackbar({
            open: true,
            message: errorMessage,
            severity: "error",
          });

          const newMovie = {
            _id: Date.now().toString(),
            ...movieForm,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          };

          setMovies((prev) => [newMovie, ...prev]);
          setUsingDemoData(true);

          setSnackbar({
            open: true,
            message: "Movie added locally (API not available)",
            severity: "info",
          });
        }
      }

      handleCloseDialog();
    } catch (err) {
      console.error("Error adding movie:", err);
      setSnackbar({
        open: true,
        message: err.response?.data?.message || "Failed to add movie",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMovie = async () => {
    const validationErrors = validateMovieForm();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (usingDemoData || !token) {
        const updatedMovies = movies.map((movie) =>
          movie._id === selectedMovie._id
            ? { ...movie, ...movieForm, updatedAt: new Date().toISOString() }
            : movie,
        );

        setMovies(updatedMovies);

        setSnackbar({
          open: true,
          message: "Movie updated successfully! (Demo Mode)",
          severity: "success",
        });
      } else {
        try {
          const response = await axios.put(
            `${API_BASE_URL}/movies/${selectedMovie._id}`,
            movieForm,
            {
              headers: {
                Authorization: `Bearer ${token}`,
                "Content-Type": "application/json",
              },
            },
          );

          setMovies((prev) =>
            prev.map((movie) =>
              movie._id === selectedMovie._id ? response.data : movie,
            ),
          );

          setSnackbar({
            open: true,
            message: "Movie updated successfully!",
            severity: "success",
          });
        } catch (apiError) {
          const updatedMovies = movies.map((movie) =>
            movie._id === selectedMovie._id
              ? { ...movie, ...movieForm, updatedAt: new Date().toISOString() }
              : movie,
          );

          setMovies(updatedMovies);
          setUsingDemoData(true);

          setSnackbar({
            open: true,
            message: "Movie updated locally (API not available)",
            severity: "info",
          });
        }
      }

      handleCloseDialog();
    } catch (err) {
      console.error("Error updating movie:", err);
      setSnackbar({
        open: true,
        message: err.response?.data?.message || "Failed to update movie",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteMovie = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem("token");

      if (usingDemoData || !token) {
        const updatedMovies = movies.filter(
          (movie) => movie._id !== selectedMovieId,
        );
        setMovies(updatedMovies);

        setSnackbar({
          open: true,
          message: "Movie deleted successfully! (Demo Mode)",
          severity: "success",
        });
      } else {
        try {
          await axios.delete(`${API_BASE_URL}/movies/${selectedMovieId}`, {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          });

          setMovies((prev) =>
            prev.filter((movie) => movie._id !== selectedMovieId),
          );

          setSnackbar({
            open: true,
            message: "Movie deleted successfully!",
            severity: "success",
          });
        } catch (apiError) {
          const updatedMovies = movies.filter(
            (movie) => movie._id !== selectedMovieId,
          );
          setMovies(updatedMovies);
          setUsingDemoData(true);

          setSnackbar({
            open: true,
            message: "Movie deleted locally (API not available)",
            severity: "info",
          });
        }
      }

      setDeleteDialogOpen(false);
    } catch (err) {
      console.error("Error deleting movie:", err);
      setSnackbar({
        open: true,
        message: err.response?.data?.message || "Failed to delete movie",
        severity: "error",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddDialog = () => {
    setSelectedMovie(null);
    setMovieForm({
      title: "",
      description: "",
      rating: 5.0,
      releaseYear: new Date().getFullYear(),
      duration: 120,
      genre: [],
      director: "",
      cast: [],
      posterUrl: "",
      trailerUrl: "",
      imdbId: "",
      isFeatured: false,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const handleOpenEditDialog = (movie) => {
    setSelectedMovie(movie);
    setMovieForm({
      title: movie.title,
      description: movie.description,
      rating: movie.rating,
      releaseYear: movie.releaseYear,
      duration: movie.duration,
      genre: [...(movie.genre || [])],
      director: movie.director,
      cast: [...(movie.cast || [])],
      posterUrl: movie.posterUrl,
      trailerUrl: movie.trailerUrl || "",
      imdbId: movie.imdbId || "",
      isFeatured: movie.isFeatured || false,
    });
    setErrors({});
    setDialogOpen(true);
  };

  const handleOpenViewDialog = (movie) => {
    setSelectedMovie(movie);
    setViewDialogOpen(true);
  };

  const handleOpenDeleteDialog = (movieId) => {
    setSelectedMovieId(movieId);
    setDeleteDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedMovie(null);
    setErrors({});
  };

  const handleCloseViewDialog = () => {
    setViewDialogOpen(false);
    setSelectedMovie(null);
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialogOpen(false);
    setSelectedMovieId(null);
  };

  const handleFormChange = (field, value) => {
    setMovieForm((prev) => ({
      ...prev,
      [field]: value,
    }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const handleGenreChange = (event) => {
    const { value } = event.target;
    setMovieForm((prev) => ({
      ...prev,
      genre: typeof value === "string" ? value.split(",") : value,
    }));
    if (errors.genre) {
      setErrors((prev) => ({ ...prev, genre: undefined }));
    }
  };

  const handleCastChange = (value) => {
    const castArray = value
      .split(",")
      .map((item) => item.trim())
      .filter((item) => item);
    handleFormChange("cast", castArray);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleSort = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("desc");
    }
  };

  const handleMenuOpen = (event, movieId) => {
    setMoreMenuAnchor(event.currentTarget);
    setSelectedMovieId(movieId);
  };

  const handleMenuClose = () => {
    setMoreMenuAnchor(null);
    setSelectedMovieId(null);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleGoBack = () => {
    navigate(-1);
  };

  const handleRefresh = () => {
    fetchMovies();
  };

  const handleSnackbarClose = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getThemeStyles = () => {
    if (mode === "dark") {
      return {
        bgPrimary: "rgba(15, 23, 42, 0.95)",
        bgSecondary: "rgba(30, 41, 59, 0.9)",
        textPrimary: "#f1f5f9",
        textSecondary: "#cbd5e1",
        borderColor: "rgba(255, 255, 255, 0.15)",
        cardBg: "rgba(15, 23, 42, 0.95)",
        tableHeaderBg: "rgba(30, 41, 59, 0.9)",
        tableRowHover: "rgba(255, 255, 255, 0.05)",
      };
    } else {
      return {
        bgPrimary: "#ffffff",
        bgSecondary: "#f8f9fa",
        textPrimary: "#2d3748",
        textSecondary: "#718096",
        borderColor: "#e2e8f0",
        cardBg: "linear-gradient(145deg, #f0f0f0, #ffffff)",
        tableHeaderBg: "#f8f9fa",
        tableRowHover: "rgba(0, 0, 0, 0.04)",
      };
    }
  };

  const themeStyles = getThemeStyles();

  const statCards = [
    {
      title: "Total Movies",
      value: stats.totalMovies,
      icon: <MovieIcon />,
      color: "#667eea",
    },
    {
      title: "Featured Movies",
      value: stats.featuredMovies,
      icon: <StarIcon />,
      color: "#764ba2",
    },
    {
      title: "Avg Rating",
      value: stats.avgRating,
      icon: <TrendingUpIcon />,
      color: "#48bb78",
    },
    {
      title: "Recent Additions",
      value: stats.recentAdditions,
      icon: <PeopleIcon />,
      color: "#ed8936",
    },
  ];

  const initialFormValues = {
    title: "The Matrix",
    description:
      "A computer hacker learns from mysterious rebels about the true nature of his reality and his role in the war against its controllers.",
    rating: 8.7,
    releaseYear: 1999,
    duration: 136,
    genre: ["Action", "Sci-Fi"],
    director: "Lana Wachowski, Lilly Wachowski",
    cast: ["Keanu Reeves", "Laurence Fishburne", "Carrie-Anne Moss"],
    posterUrl:
      "https://image.tmdb.org/t/p/w500/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg",
    trailerUrl: "https://www.youtube.com/watch?v=vKQi3bBA1y8",
    imdbId: "tt0133093",
    isFeatured: true,
  };

  return (
    <div
      className="admin-dashboard"
      data-theme={mode}
      style={{
        backgroundColor: mode === "dark" ? "#0f172a" : "#f8fafc",
        color: themeStyles.textPrimary,
        minHeight: "100vh",
        transition: "background-color 0.3s ease, color 0.3s ease",
      }}
    >
      {/* Header */}
      <Paper
        elevation={3}
        className="admin-header neu-card"
        sx={{
          background:
            mode === "dark"
              ? "linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.9) 100%)"
              : "linear-gradient(135deg, #667eea 0%, #764ba2 100%) !important",
          color: "white !important",
          borderRadius: "0 0 24px 24px !important",
          mb: 4,
          borderBottom:
            mode === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "none",
        }}
      >
        <Container maxWidth="xl">
          <Box className="header-content">
            <Box className="header-left">
              <IconButton
                onClick={handleGoBack}
                className="neu-btn back-btn"
                sx={{
                  color: "white",
                  mr: 2,
                  backgroundColor:
                    mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(255, 255, 255, 0.2)",
                  "&:hover": {
                    backgroundColor:
                      mode === "dark"
                        ? "rgba(255, 255, 255, 0.2)"
                        : "rgba(255, 255, 255, 0.3)",
                  },
                }}
              >
                <ArrowBackIcon />
              </IconButton>
              <AdminIcon className="header-icon" />
              <Box>
                <Typography variant="h4" className="header-title">
                  Admin Dashboard
                </Typography>
                <Typography variant="subtitle2" className="header-subtitle">
                  Welcome back, {user?.name || "Admin"}
                  {usingDemoData && " (Demo Mode)"}
                </Typography>
              </Box>
            </Box>
            <Box className="header-right">
              <Box className="user-info">
                <Avatar className="neu-avatar user-avatar">
                  {user?.name?.charAt(0) || "A"}
                </Avatar>
                <Box className="user-details">
                  <Typography variant="subtitle1" className="user-name">
                    {user?.name || "Admin User"}
                  </Typography>
                  <Typography variant="body2" className="user-role">
                    Administrator
                  </Typography>
                </Box>
              </Box>

              {/* Theme Toggle Button */}
              <Tooltip
                title={
                  mode === "dark"
                    ? "Switch to Light Mode"
                    : "Switch to Dark Mode"
                }
              >
                <IconButton
                  className="neu-btn header-action-btn"
                  onClick={toggleTheme}
                  sx={{
                    color: mode === "dark" ? "#fbbf24" : "white",
                    backgroundColor:
                      mode === "dark"
                        ? "rgba(251, 191, 36, 0.1)"
                        : "rgba(255, 255, 255, 0.2)",
                    "&:hover": {
                      backgroundColor:
                        mode === "dark"
                          ? "rgba(251, 191, 36, 0.2)"
                          : "rgba(255, 255, 255, 0.3)",
                    },
                  }}
                >
                  {mode === "dark" ? <LightModeIcon /> : <DarkModeIcon />}
                </IconButton>
              </Tooltip>

              <Tooltip title="Refresh">
                <IconButton
                  className="neu-btn header-action-btn"
                  onClick={handleRefresh}
                  disabled={loading}
                  sx={{
                    color: "white",
                    backgroundColor:
                      mode === "dark"
                        ? "rgba(255, 255, 255, 0.1)"
                        : "rgba(255, 255, 255, 0.2)",
                    "&:hover": {
                      backgroundColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(255, 255, 255, 0.3)",
                    },
                  }}
                >
                  <RefreshIcon />
                </IconButton>
              </Tooltip>
              <Tooltip title="Logout">
                <IconButton
                  className="neu-btn header-action-btn logout-btn"
                  onClick={handleLogout}
                  sx={{
                    color: "white",
                    backgroundColor:
                      mode === "dark"
                        ? "rgba(239, 68, 68, 0.2)"
                        : "rgba(255, 255, 255, 0.2)",
                    "&:hover": {
                      backgroundColor:
                        mode === "dark"
                          ? "rgba(239, 68, 68, 0.3)"
                          : "rgba(255, 255, 255, 0.3)",
                    },
                  }}
                >
                  <LogoutIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        </Container>
      </Paper>

      {/* Main Content */}
      <Container maxWidth="xl" className="admin-content">
        {/* Stats Cards */}
        <Grid container spacing={3} className="stats-grid" sx={{ mb: 4 }}>
          {statCards.map((stat, index) => (
            <Grid item xs={12} sm={6} md={3} key={index}>
              <Card
                className="neu-card stat-card"
                sx={{
                  background:
                    mode === "dark"
                      ? "rgba(15, 23, 42, 0.9)"
                      : "linear-gradient(145deg, #f0f0f0, #ffffff)",
                  border:
                    mode === "dark"
                      ? "1px solid rgba(255, 255, 255, 0.15)"
                      : "none",
                  color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                  "&:hover": {
                    transform: "translateY(-8px)",
                    boxShadow:
                      mode === "dark"
                        ? "0 15px 50px rgba(0, 0, 0, 0.3)"
                        : "0 15px 50px rgba(0, 0, 0, 0.15)",
                  },
                }}
              >
                <CardContent>
                  <Box className="stat-card-header">
                    <Box
                      className="stat-icon-container neu-inset"
                      sx={{
                        backgroundColor:
                          mode === "dark"
                            ? `${stat.color}20`
                            : `${stat.color}15`,
                        backdropFilter: mode === "dark" ? "blur(10px)" : "none",
                      }}
                    >
                      <Box sx={{ color: stat.color }}>{stat.icon}</Box>
                    </Box>
                    <Typography
                      variant="h2"
                      className="stat-value"
                      sx={{
                        color:
                          mode === "dark"
                            ? `linear-gradient(135deg, ${stat.color} 0%, ${stat.color}80 100%)`
                            : `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
                        background:
                          mode === "dark"
                            ? `linear-gradient(135deg, ${stat.color} 0%, ${stat.color}80 100%)`
                            : `linear-gradient(135deg, #667eea 0%, #764ba2 100%)`,
                        WebkitBackgroundClip: "text",
                        WebkitTextFillColor: "transparent",
                        backgroundClip: "text",
                      }}
                    >
                      {stat.value}
                    </Typography>
                  </Box>
                  <Typography
                    variant="h6"
                    className="stat-title"
                    sx={{
                      mb: 0.5,
                      color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    }}
                  >
                    {stat.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{
                      color: mode === "dark" ? "#94a3b8" : "#718096",
                    }}
                  >
                    {stat.title === "Avg Rating" ? "Out of 10" : "In database"}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Search and Filter Bar */}
        <Paper
          elevation={2}
          className="neu-card filter-bar"
          sx={{
            mb: 3,
            background:
              mode === "dark"
                ? "rgba(15, 23, 42, 0.9)"
                : "linear-gradient(145deg, #f0f0f0, #ffffff)",
            border:
              mode === "dark" ? "1px solid rgba(255, 255, 255, 0.15)" : "none",
          }}
        >
          <Box className="filter-content">
            <Box className="filter-left">
              <TextField
                placeholder="Search movies..."
                variant="outlined"
                size="small"
                className="neu-input search-input"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ flex: 1 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon
                        className="neu-input-icon"
                        sx={{ color: mode === "dark" ? "#94a3b8" : "#718096" }}
                      />
                    </InputAdornment>
                  ),
                  sx: {
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                  },
                }}
              />
              <FormControl
                size="small"
                className="neu-select filter-select"
                sx={{ minWidth: 120 }}
              >
                <InputLabel
                  sx={{
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  }}
                >
                  Filter
                </InputLabel>
                <Select
                  value={filterStatus}
                  label="Filter"
                  onChange={(e) => setFilterStatus(e.target.value)}
                  sx={{
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                  }}
                >
                  <MenuItem value="all">All Movies</MenuItem>
                  <MenuItem value="featured">Featured Only</MenuItem>
                  <MenuItem value="recent">Recent (1 month)</MenuItem>
                </Select>
              </FormControl>
              <Tooltip title={`Sort by ${sortBy} (${sortOrder})`}>
                <Button
                  startIcon={<SortIcon />}
                  onClick={() =>
                    setAnchorEl(document.querySelector(".filter-left"))
                  }
                  className="neu-btn"
                  sx={{
                    textTransform: "none",
                    backgroundColor:
                      mode === "dark"
                        ? "rgba(255, 255, 255, 0.05)"
                        : "rgba(102, 126, 234, 0.1)",
                    color: mode === "dark" ? "#f1f5f9" : "#667eea",
                    "&:hover": {
                      backgroundColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.1)"
                          : "rgba(102, 126, 234, 0.2)",
                    },
                  }}
                >
                  Sort
                </Button>
              </Tooltip>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => setAnchorEl(null)}
                className="neu-menu"
                PaperProps={{
                  sx: {
                    backgroundColor:
                      mode === "dark" ? "rgba(15, 23, 42, 0.95)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    border:
                      mode === "dark"
                        ? "1px solid rgba(255, 255, 255, 0.15)"
                        : "none",
                    boxShadow:
                      mode === "dark"
                        ? "0 8px 32px rgba(0, 0, 0, 0.3)"
                        : "0 8px 32px rgba(0, 0, 0, 0.1)",
                  },
                }}
              >
                <MenuItem
                  onClick={() => {
                    handleSort("title");
                    setAnchorEl(null);
                  }}
                  sx={{
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "&:hover": {
                      backgroundColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.1)"
                          : "rgba(102, 126, 234, 0.1)",
                    },
                  }}
                >
                  Title{" "}
                  {sortBy === "title" && (sortOrder === "asc" ? "↑" : "↓")}
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    handleSort("rating");
                    setAnchorEl(null);
                  }}
                  sx={{
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "&:hover": {
                      backgroundColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.1)"
                          : "rgba(102, 126, 234, 0.1)",
                    },
                  }}
                >
                  Rating{" "}
                  {sortBy === "rating" && (sortOrder === "asc" ? "↑" : "↓")}
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    handleSort("releaseYear");
                    setAnchorEl(null);
                  }}
                  sx={{
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "&:hover": {
                      backgroundColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.1)"
                          : "rgba(102, 126, 234, 0.1)",
                    },
                  }}
                >
                  Year{" "}
                  {sortBy === "releaseYear" &&
                    (sortOrder === "asc" ? "↑" : "↓")}
                </MenuItem>
                <MenuItem
                  onClick={() => {
                    handleSort("createdAt");
                    setAnchorEl(null);
                  }}
                  sx={{
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "&:hover": {
                      backgroundColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.1)"
                          : "rgba(102, 126, 234, 0.1)",
                    },
                  }}
                >
                  Date Added{" "}
                  {sortBy === "createdAt" && (sortOrder === "asc" ? "↑" : "↓")}
                </MenuItem>
              </Menu>
            </Box>
            <Box className="filter-right">
              <Button
                variant="contained"
                color="primary"
                startIcon={<AddIcon />}
                onClick={handleOpenAddDialog}
                className="neu-btn add-movie-btn"
                sx={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  borderRadius: "12px",
                  px: 3,
                  py: 1,
                  fontWeight: 600,
                  color: "white",
                  "&:hover": {
                    background:
                      "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
                    transform: "translateY(-2px)",
                    boxShadow: "0 8px 25px rgba(102, 126, 234, 0.4)",
                  },
                }}
              >
                Add New Movie
              </Button>
              <Tooltip title="Load sample data for testing">
                <Button
                  variant="outlined"
                  color="secondary"
                  onClick={() => {
                    setMovieForm(initialFormValues);
                    setDialogOpen(true);
                  }}
                  className="neu-btn"
                  sx={{
                    ml: 1,
                    color: mode === "dark" ? "#94a3b8" : "#667eea",
                    borderColor:
                      mode === "dark"
                        ? "rgba(255, 255, 255, 0.3)"
                        : "rgba(102, 126, 234, 0.5)",
                    "&:hover": {
                      backgroundColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.1)"
                          : "rgba(102, 126, 234, 0.1)",
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.5)"
                          : "#667eea",
                    },
                  }}
                >
                  Test Form
                </Button>
              </Tooltip>
            </Box>
          </Box>
        </Paper>

        {/* Demo Mode Alert */}
        {usingDemoData && (
          <Alert
            severity="info"
            sx={{
              mb: 2,
              backgroundColor:
                mode === "dark" ? "rgba(59, 130, 246, 0.1)" : "#dbeafe",
              color: mode === "dark" ? "#93c5fd" : "#1e40af",
              border:
                mode === "dark"
                  ? "1px solid rgba(59, 130, 246, 0.3)"
                  : "1px solid #93c5fd",
            }}
          >
            You are in demo mode. Movies are stored locally and will be lost on
            page refresh.
          </Alert>
        )}

        {/* Movies Table */}
        <Paper
          elevation={2}
          className="neu-card movies-table-container"
          sx={{
            background:
              mode === "dark"
                ? "rgba(15, 23, 42, 0.9)"
                : "linear-gradient(145deg, #f0f0f0, #ffffff)",
            border:
              mode === "dark" ? "1px solid rgba(255, 255, 255, 0.15)" : "none",
            color: mode === "dark" ? "#f1f5f9" : "#2d3748",
          }}
        >
          {loading ? (
            <Box className="loading-container" sx={{ py: 8 }}>
              <LinearProgress
                sx={{
                  width: "100%",
                  mb: 2,
                  backgroundColor:
                    mode === "dark" ? "rgba(255, 255, 255, 0.1)" : "#e2e8f0",
                  "& .MuiLinearProgress-bar": {
                    background:
                      "linear-gradient(90deg, #667eea 0%, #764ba2 100%)",
                  },
                }}
              />
              <Typography
                variant="body1"
                sx={{ color: themeStyles.textSecondary }}
              >
                Loading movies...
              </Typography>
            </Box>
          ) : error ? (
            <Box
              className="error-container"
              sx={{ py: 8, textAlign: "center" }}
            >
              <WarningIcon sx={{ fontSize: 48, color: "error.main", mb: 2 }} />
              <Typography
                variant="body1"
                sx={{ mb: 2, color: themeStyles.textSecondary }}
              >
                {error}
              </Typography>
              <Button
                variant="outlined"
                onClick={fetchMovies}
                className="neu-btn"
                sx={{
                  color: mode === "dark" ? "#f1f5f9" : "#667eea",
                  borderColor:
                    mode === "dark"
                      ? "rgba(255, 255, 255, 0.3)"
                      : "rgba(102, 126, 234, 0.5)",
                }}
              >
                Retry
              </Button>
            </Box>
          ) : filteredMovies.length === 0 ? (
            <Box
              className="empty-container"
              sx={{ py: 8, textAlign: "center" }}
            >
              <SearchIcon
                sx={{
                  fontSize: 48,
                  color: mode === "dark" ? "#475569" : "#cbd5e1",
                  mb: 2,
                }}
              />
              <Typography
                variant="h6"
                sx={{ mb: 1, color: themeStyles.textSecondary }}
              >
                No movies found
              </Typography>
              <Typography
                variant="body2"
                sx={{ mb: 3, color: themeStyles.textSecondary }}
              >
                {searchQuery
                  ? "Try a different search term"
                  : "Add your first movie"}
              </Typography>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={handleOpenAddDialog}
                className="neu-btn"
                sx={{
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  color: "white",
                  "&:hover": {
                    background:
                      "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
                  },
                }}
              >
                Add Movie
              </Button>
            </Box>
          ) : (
            <>
              <TableContainer>
                <Table>
                  <TableHead>
                    <TableRow
                      sx={{
                        backgroundColor:
                          mode === "dark" ? "rgba(30, 41, 59, 0.9)" : "#f8f9fa",
                      }}
                    >
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                          borderBottomColor:
                            mode === "dark"
                              ? "rgba(255, 255, 255, 0.1)"
                              : "#e2e8f0",
                        }}
                      >
                        Poster
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                          borderBottomColor:
                            mode === "dark"
                              ? "rgba(255, 255, 255, 0.1)"
                              : "#e2e8f0",
                        }}
                      >
                        Title
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                          borderBottomColor:
                            mode === "dark"
                              ? "rgba(255, 255, 255, 0.1)"
                              : "#e2e8f0",
                        }}
                      >
                        Rating
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                          borderBottomColor:
                            mode === "dark"
                              ? "rgba(255, 255, 255, 0.1)"
                              : "#e2e8f0",
                        }}
                      >
                        Year
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                          borderBottomColor:
                            mode === "dark"
                              ? "rgba(255, 255, 255, 0.1)"
                              : "#e2e8f0",
                        }}
                      >
                        Duration
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                          borderBottomColor:
                            mode === "dark"
                              ? "rgba(255, 255, 255, 0.1)"
                              : "#e2e8f0",
                        }}
                      >
                        Genre
                      </TableCell>
                      <TableCell
                        sx={{
                          fontWeight: 600,
                          color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                          borderBottomColor:
                            mode === "dark"
                              ? "rgba(255, 255, 255, 0.1)"
                              : "#e2e8f0",
                        }}
                      >
                        Status
                      </TableCell>
                      <TableCell
                        align="right"
                        sx={{
                          fontWeight: 600,
                          color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                          borderBottomColor:
                            mode === "dark"
                              ? "rgba(255, 255, 255, 0.1)"
                              : "#e2e8f0",
                        }}
                      >
                        Actions
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredMovies
                      .slice(
                        page * rowsPerPage,
                        page * rowsPerPage + rowsPerPage,
                      )
                      .map((movie, index) => (
                        <TableRow
                          key={movie._id}
                          hover
                          sx={{
                            "&:hover": {
                              backgroundColor:
                                mode === "dark"
                                  ? "rgba(255, 255, 255, 0.05)"
                                  : "rgba(0, 0, 0, 0.04)",
                            },
                            borderBottomColor:
                              mode === "dark"
                                ? "rgba(255, 255, 255, 0.1)"
                                : "#e2e8f0",
                          }}
                        >
                          <TableCell>
                            <Avatar
                              variant="rounded"
                              src={movie.posterUrl}
                              className="neu-avatar movie-poster"
                              sx={{
                                width: 60,
                                height: 90,
                                cursor: "pointer",
                              }}
                              onClick={() => handleOpenViewDialog(movie)}
                            >
                              <MovieIcon />
                            </Avatar>
                          </TableCell>
                          <TableCell>
                            <Box>
                              <Typography
                                variant="subtitle2"
                                sx={{
                                  fontWeight: 600,
                                  color:
                                    mode === "dark" ? "#f1f5f9" : "#2d3748",
                                }}
                              >
                                {movie.title}
                              </Typography>
                              <Typography
                                variant="body2"
                                sx={{
                                  color:
                                    mode === "dark" ? "#94a3b8" : "#718096",
                                }}
                              >
                                {movie.director}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                alignItems: "center",
                                gap: 1,
                              }}
                            >
                              <Rating
                                value={movie.rating / 2}
                                precision={0.1}
                                readOnly
                                size="small"
                              />
                              <Typography
                                variant="body2"
                                sx={{
                                  fontWeight: 600,
                                  color:
                                    mode === "dark" ? "#f1f5f9" : "#2d3748",
                                }}
                              >
                                {movie.rating.toFixed(1)}
                              </Typography>
                            </Box>
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={movie.releaseYear}
                              size="small"
                              icon={<CalendarIcon />}
                              className="neu-chip"
                              sx={{
                                backgroundColor:
                                  mode === "dark"
                                    ? "rgba(255, 255, 255, 0.1)"
                                    : "rgba(102, 126, 234, 0.1)",
                                color: mode === "dark" ? "#f1f5f9" : "#667eea",
                                "& .MuiChip-icon": {
                                  color:
                                    mode === "dark" ? "#f1f5f9" : "#667eea",
                                },
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={formatDuration(movie.duration)}
                              size="small"
                              icon={<TimeIcon />}
                              className="neu-chip"
                              sx={{
                                backgroundColor:
                                  mode === "dark"
                                    ? "rgba(255, 255, 255, 0.1)"
                                    : "rgba(102, 126, 234, 0.1)",
                                color: mode === "dark" ? "#f1f5f9" : "#667eea",
                                "& .MuiChip-icon": {
                                  color:
                                    mode === "dark" ? "#f1f5f9" : "#667eea",
                                },
                              }}
                            />
                          </TableCell>
                          <TableCell>
                            <Box
                              sx={{
                                display: "flex",
                                gap: 0.5,
                                flexWrap: "wrap",
                              }}
                            >
                              {movie.genre?.slice(0, 2).map((g, idx) => (
                                <Chip
                                  key={idx}
                                  label={g}
                                  size="small"
                                  className="neu-chip genre-chip"
                                  sx={{
                                    backgroundColor:
                                      mode === "dark"
                                        ? "rgba(255, 255, 255, 0.1)"
                                        : "rgba(102, 126, 234, 0.1)",
                                    color:
                                      mode === "dark" ? "#f1f5f9" : "#667eea",
                                  }}
                                />
                              ))}
                              {movie.genre && movie.genre.length > 2 && (
                                <Chip
                                  label={`+${movie.genre.length - 2}`}
                                  size="small"
                                  className="neu-chip more-chip"
                                  sx={{
                                    backgroundColor:
                                      mode === "dark"
                                        ? "rgba(255, 255, 255, 0.05)"
                                        : "rgba(102, 126, 234, 0.05)",
                                    color:
                                      mode === "dark" ? "#94a3b8" : "#718096",
                                  }}
                                />
                              )}
                            </Box>
                          </TableCell>
                          <TableCell>
                            {movie.isFeatured ? (
                              <Chip
                                label="Featured"
                                color="primary"
                                size="small"
                                icon={<StarIcon />}
                                sx={{
                                  backgroundColor:
                                    mode === "dark"
                                      ? "rgba(59, 130, 246, 0.2)"
                                      : "#3b82f6",
                                  color: mode === "dark" ? "#60a5fa" : "white",
                                }}
                              />
                            ) : (
                              <Chip
                                label="Regular"
                                variant="outlined"
                                size="small"
                                sx={{
                                  borderColor:
                                    mode === "dark"
                                      ? "rgba(255, 255, 255, 0.3)"
                                      : "#d1d5db",
                                  color:
                                    mode === "dark" ? "#94a3b8" : "#6b7280",
                                }}
                              />
                            )}
                          </TableCell>
                          <TableCell align="right">
                            <Tooltip title="View Details">
                              <IconButton
                                size="small"
                                onClick={() => handleOpenViewDialog(movie)}
                                className="neu-btn"
                                sx={{
                                  mr: 0.5,
                                  backgroundColor:
                                    mode === "dark"
                                      ? "rgba(255, 255, 255, 0.05)"
                                      : "rgba(102, 126, 234, 0.1)",
                                  color:
                                    mode === "dark" ? "#f1f5f9" : "#667eea",
                                  "&:hover": {
                                    backgroundColor:
                                      mode === "dark"
                                        ? "rgba(255, 255, 255, 0.1)"
                                        : "rgba(102, 126, 234, 0.2)",
                                  },
                                }}
                              >
                                <ViewIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                onClick={() => handleOpenEditDialog(movie)}
                                className="neu-btn"
                                sx={{
                                  mr: 0.5,
                                  backgroundColor:
                                    mode === "dark"
                                      ? "rgba(255, 255, 255, 0.05)"
                                      : "rgba(102, 126, 234, 0.1)",
                                  color:
                                    mode === "dark" ? "#f1f5f9" : "#667eea",
                                  "&:hover": {
                                    backgroundColor:
                                      mode === "dark"
                                        ? "rgba(255, 255, 255, 0.1)"
                                        : "rgba(102, 126, 234, 0.2)",
                                  },
                                }}
                              >
                                <EditIcon />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="More Actions">
                              <IconButton
                                size="small"
                                onClick={(e) => handleMenuOpen(e, movie._id)}
                                className="neu-btn"
                                sx={{
                                  backgroundColor:
                                    mode === "dark"
                                      ? "rgba(255, 255, 255, 0.05)"
                                      : "rgba(102, 126, 234, 0.1)",
                                  color:
                                    mode === "dark" ? "#f1f5f9" : "#667eea",
                                  "&:hover": {
                                    backgroundColor:
                                      mode === "dark"
                                        ? "rgba(255, 255, 255, 0.1)"
                                        : "rgba(102, 126, 234, 0.2)",
                                  },
                                }}
                              >
                                <MoreIcon />
                              </IconButton>
                            </Tooltip>
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </TableContainer>
              <TablePagination
                rowsPerPageOptions={[5, 10, 25]}
                component="div"
                count={filteredMovies.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                sx={{
                  color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                  borderTopColor:
                    mode === "dark" ? "rgba(255, 255, 255, 0.1)" : "#e2e8f0",
                  "& .MuiTablePagination-selectIcon": {
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                  },
                  "& .MuiIconButton-root": {
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "&:hover": {
                      backgroundColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.1)"
                          : "rgba(0, 0, 0, 0.04)",
                    },
                    "&.Mui-disabled": {
                      color: mode === "dark" ? "#64748b" : "#9ca3af",
                    },
                  },
                  "& .MuiSelect-select": {
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                  },
                }}
              />
            </>
          )}
        </Paper>
      </Container>

      {/* Floating Action Button */}
      <Fab
        color="primary"
        aria-label="add"
        onClick={handleOpenAddDialog}
        className="neu-fab"
        sx={{
          position: "fixed",
          bottom: 32,
          right: 32,
          background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
          color: "white",
          "&:hover": {
            background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
            transform: "scale(1.1)",
          },
        }}
      >
        <AddIcon />
      </Fab>

      {/* Add/Edit Movie Dialog */}
      <Dialog
        open={dialogOpen}
        onClose={handleCloseDialog}
        maxWidth="md"
        fullWidth
        className="neu-dialog"
        PaperProps={{
          sx: {
            backgroundColor:
              mode === "dark" ? "rgba(15, 23, 42, 0.95)" : "white",
            color: mode === "dark" ? "#f1f5f9" : "#2d3748",
            border:
              mode === "dark" ? "1px solid rgba(255, 255, 255, 0.15)" : "none",
            backgroundImage: "none",
          },
        }}
      >
        <DialogTitle
          className="neu-dialog-title"
          sx={{
            background:
              mode === "dark"
                ? "linear-gradient(135deg, rgba(15, 23, 42, 0.95) 0%, rgba(30, 41, 59, 0.9) 100%)"
                : "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
            color: "white",
            borderBottom:
              mode === "dark" ? "1px solid rgba(255, 255, 255, 0.1)" : "none",
          }}
        >
          <Typography variant="h5" sx={{ fontWeight: 600 }}>
            {selectedMovie ? "Edit Movie" : "Add New Movie"}
          </Typography>
          <Typography variant="body2" sx={{ opacity: 0.9 }}>
            * Required fields
          </Typography>
        </DialogTitle>
        <DialogContent
          dividers
          sx={{
            backgroundColor:
              mode === "dark" ? "rgba(15, 23, 42, 0.95)" : "white",
            borderColor:
              mode === "dark" ? "rgba(255, 255, 255, 0.1)" : "#e2e8f0",
          }}
        >
          <Grid container spacing={3} sx={{ pt: 2 }}>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Movie Title *"
                value={movieForm.title}
                onChange={(e) => handleFormChange("title", e.target.value)}
                error={!!errors.title}
                helperText={errors.title}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#667eea",
                    },
                  },
                  "& .MuiInputLabel-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                  "& .MuiFormHelperText-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Description *"
                value={movieForm.description}
                onChange={(e) =>
                  handleFormChange("description", e.target.value)
                }
                multiline
                rows={3}
                error={!!errors.description}
                helperText={errors.description}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#667eea",
                    },
                  },
                  "& .MuiInputLabel-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                  "& .MuiFormHelperText-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                }}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Rating (0-10) *"
                type="number"
                value={movieForm.rating}
                onChange={(e) =>
                  handleFormChange("rating", parseFloat(e.target.value))
                }
                error={!!errors.rating}
                helperText={errors.rating}
                InputProps={{ inputProps: { min: 0, max: 10, step: 0.1 } }}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#667eea",
                    },
                  },
                  "& .MuiInputLabel-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                  "& .MuiFormHelperText-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                }}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Release Year *"
                type="number"
                value={movieForm.releaseYear}
                onChange={(e) =>
                  handleFormChange("releaseYear", parseInt(e.target.value))
                }
                error={!!errors.releaseYear}
                helperText={errors.releaseYear}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#667eea",
                    },
                  },
                  "& .MuiInputLabel-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                  "& .MuiFormHelperText-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                }}
              />
            </Grid>
            <Grid item xs={6}>
              <TextField
                fullWidth
                label="Duration (minutes) *"
                type="number"
                value={movieForm.duration}
                onChange={(e) =>
                  handleFormChange("duration", parseInt(e.target.value))
                }
                error={!!errors.duration}
                helperText={errors.duration}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#667eea",
                    },
                  },
                  "& .MuiInputLabel-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                  "& .MuiFormHelperText-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                }}
              />
            </Grid>
            <Grid item xs={6}>
              <FormControl fullWidth error={!!errors.genre} required>
                <InputLabel
                  sx={{
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  }}
                >
                  Genre *
                </InputLabel>
                <Select
                  multiple
                  value={movieForm.genre}
                  onChange={handleGenreChange}
                  label="Genre *"
                  renderValue={(selected) => selected.join(", ")}
                  sx={{
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#667eea",
                    },
                  }}
                >
                  {genreOptions.map((genre) => (
                    <MenuItem
                      key={genre}
                      value={genre}
                      sx={{
                        backgroundColor:
                          mode === "dark" ? "rgba(15, 23, 42, 0.95)" : "white",
                        color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                        "&:hover": {
                          backgroundColor:
                            mode === "dark"
                              ? "rgba(255, 255, 255, 0.1)"
                              : "rgba(102, 126, 234, 0.1)",
                        },
                        "&.Mui-selected": {
                          backgroundColor:
                            mode === "dark"
                              ? "rgba(102, 126, 234, 0.2)"
                              : "rgba(102, 126, 234, 0.1)",
                          "&:hover": {
                            backgroundColor:
                              mode === "dark"
                                ? "rgba(102, 126, 234, 0.3)"
                                : "rgba(102, 126, 234, 0.2)",
                          },
                        },
                      }}
                    >
                      {genre}
                    </MenuItem>
                  ))}
                </Select>
                {errors.genre && (
                  <FormHelperText
                    sx={{ color: mode === "dark" ? "#fca5a5" : "#dc2626" }}
                  >
                    {errors.genre}
                  </FormHelperText>
                )}
              </FormControl>
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Director *"
                value={movieForm.director}
                onChange={(e) => handleFormChange("director", e.target.value)}
                error={!!errors.director}
                helperText={errors.director}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#667eea",
                    },
                  },
                  "& .MuiInputLabel-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                  "& .MuiFormHelperText-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Cast (comma separated) *"
                value={movieForm.cast.join(", ")}
                onChange={(e) => handleCastChange(e.target.value)}
                error={!!errors.cast}
                helperText={errors.cast || "Separate names with commas"}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#667eea",
                    },
                  },
                  "& .MuiInputLabel-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                  "& .MuiFormHelperText-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Poster URL *"
                value={movieForm.posterUrl}
                onChange={(e) => handleFormChange("posterUrl", e.target.value)}
                error={!!errors.posterUrl}
                helperText={errors.posterUrl}
                required
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#667eea",
                    },
                  },
                  "& .MuiInputLabel-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                  "& .MuiFormHelperText-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Trailer URL"
                value={movieForm.trailerUrl}
                onChange={(e) => handleFormChange("trailerUrl", e.target.value)}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#667eea",
                    },
                  },
                  "& .MuiInputLabel-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <TextField
                fullWidth
                label="IMDB ID"
                value={movieForm.imdbId}
                onChange={(e) => handleFormChange("imdbId", e.target.value)}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    backgroundColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.05)" : "white",
                    color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                    "& .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.2)"
                          : "rgba(0, 0, 0, 0.23)",
                    },
                    "&:hover .MuiOutlinedInput-notchedOutline": {
                      borderColor:
                        mode === "dark"
                          ? "rgba(255, 255, 255, 0.3)"
                          : "#667eea",
                    },
                    "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                      borderColor: "#667eea",
                    },
                  },
                  "& .MuiInputLabel-root": {
                    color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  },
                }}
              />
            </Grid>
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={movieForm.isFeatured}
                    onChange={(e) =>
                      handleFormChange("isFeatured", e.target.checked)
                    }
                    color="primary"
                  />
                }
                label="Featured Movie"
                sx={{
                  color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                }}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions
          sx={{
            p: 3,
            backgroundColor:
              mode === "dark" ? "rgba(15, 23, 42, 0.95)" : "white",
            borderTop:
              mode === "dark"
                ? "1px solid rgba(255, 255, 255, 0.1)"
                : "1px solid #e2e8f0",
          }}
        >
          <Button
            onClick={handleCloseDialog}
            startIcon={<CancelIcon />}
            sx={{
              color: mode === "dark" ? "#94a3b8" : "#2d3748",
              borderColor:
                mode === "dark" ? "rgba(255, 255, 255, 0.3)" : "#d1d5db",
              "&:hover": {
                backgroundColor:
                  mode === "dark"
                    ? "rgba(255, 255, 255, 0.1)"
                    : "rgba(0, 0, 0, 0.04)",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={selectedMovie ? handleUpdateMovie : handleAddMovie}
            variant="contained"
            color="primary"
            startIcon={selectedMovie ? <SaveIcon /> : <AddIcon />}
            disabled={loading}
            sx={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              color: "white",
              "&:hover": {
                background: "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
                transform: "translateY(-2px)",
                boxShadow: "0 8px 25px rgba(102, 126, 234, 0.4)",
              },
              "&.Mui-disabled": {
                background:
                  mode === "dark"
                    ? "rgba(255, 255, 255, 0.1)"
                    : "rgba(0, 0, 0, 0.12)",
                color:
                  mode === "dark"
                    ? "rgba(255, 255, 255, 0.3)"
                    : "rgba(0, 0, 0, 0.26)",
              },
            }}
          >
            {selectedMovie ? "Update Movie" : "Add Movie"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* View Movie Dialog */}
      <Dialog
        open={viewDialogOpen}
        onClose={handleCloseViewDialog}
        maxWidth="md"
        fullWidth
        className="neu-dialog"
        PaperProps={{
          sx: {
            backgroundColor:
              mode === "dark" ? "rgba(15, 23, 42, 0.95)" : "white",
            color: mode === "dark" ? "#f1f5f9" : "#2d3748",
            border:
              mode === "dark" ? "1px solid rgba(255, 255, 255, 0.15)" : "none",
            backgroundImage: "none",
          },
        }}
      >
        {selectedMovie && (
          <>
            <DialogTitle
              className="neu-dialog-title view-dialog-title"
              sx={{
                background: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.9)), url(${selectedMovie.posterUrl})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                color: "white",
                minHeight: 200,
                borderBottom:
                  mode === "dark"
                    ? "1px solid rgba(255, 255, 255, 0.1)"
                    : "none",
              }}
            >
              <Typography variant="h4" sx={{ fontWeight: 700, mb: 1 }}>
                {selectedMovie.title}
              </Typography>
              <Typography variant="subtitle1" sx={{ opacity: 0.9 }}>
                {selectedMovie.releaseYear} •{" "}
                {formatDuration(selectedMovie.duration)} •{" "}
                {selectedMovie.genre?.join(", ")}
              </Typography>
            </DialogTitle>
            <DialogContent
              dividers
              sx={{
                backgroundColor:
                  mode === "dark" ? "rgba(15, 23, 42, 0.95)" : "white",
                borderColor:
                  mode === "dark" ? "rgba(255, 255, 255, 0.1)" : "#e2e8f0",
              }}
            >
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Box sx={{ textAlign: "center" }}>
                    <Avatar
                      variant="rounded"
                      src={selectedMovie.posterUrl}
                      className="neu-avatar"
                      sx={{
                        width: "100%",
                        height: "auto",
                        maxWidth: 300,
                        mb: 2,
                        backgroundColor:
                          mode === "dark"
                            ? "rgba(255, 255, 255, 0.1)"
                            : "#f1f5f9",
                      }}
                    />
                    <Rating
                      value={selectedMovie.rating / 2}
                      precision={0.1}
                      readOnly
                      size="large"
                      sx={{ mb: 1 }}
                    />
                    <Typography
                      variant="h5"
                      sx={{
                        fontWeight: 600,
                        color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                      }}
                    >
                      {selectedMovie.rating.toFixed(1)}/10
                    </Typography>
                  </Box>
                </Grid>
                <Grid item xs={12} md={8}>
                  <Box sx={{ mb: 3 }}>
                    <Typography
                      variant="h6"
                      sx={{
                        fontWeight: 600,
                        mb: 1,
                        color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                      }}
                    >
                      Description
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{ color: mode === "dark" ? "#cbd5e1" : "#4a5568" }}
                    >
                      {selectedMovie.description}
                    </Typography>
                  </Box>
                  <Grid container spacing={2}>
                    <Grid item xs={6}>
                      <Typography
                        variant="body2"
                        sx={{ color: mode === "dark" ? "#94a3b8" : "#718096" }}
                      >
                        Director
                      </Typography>
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: 500,
                          color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                        }}
                      >
                        {selectedMovie.director}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography
                        variant="body2"
                        sx={{ color: mode === "dark" ? "#94a3b8" : "#718096" }}
                      >
                        Cast
                      </Typography>
                      <Typography
                        variant="body1"
                        sx={{
                          fontWeight: 500,
                          color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                        }}
                      >
                        {selectedMovie.cast?.slice(0, 3).join(", ")}
                      </Typography>
                    </Grid>
                    <Grid item xs={6}>
                      <Typography
                        variant="body2"
                        sx={{ color: mode === "dark" ? "#94a3b8" : "#718096" }}
                      >
                        Status
                      </Typography>
                      <Chip
                        label={
                          selectedMovie.isFeatured ? "Featured" : "Regular"
                        }
                        color={selectedMovie.isFeatured ? "primary" : "default"}
                        size="small"
                        sx={{
                          backgroundColor: selectedMovie.isFeatured
                            ? mode === "dark"
                              ? "rgba(59, 130, 246, 0.2)"
                              : "#3b82f6"
                            : mode === "dark"
                              ? "rgba(255, 255, 255, 0.1)"
                              : "transparent",
                          color: selectedMovie.isFeatured
                            ? mode === "dark"
                              ? "#60a5fa"
                              : "white"
                            : mode === "dark"
                              ? "#94a3b8"
                              : "#6b7280",
                          borderColor: !selectedMovie.isFeatured
                            ? mode === "dark"
                              ? "rgba(255, 255, 255, 0.3)"
                              : "#d1d5db"
                            : undefined,
                        }}
                      />
                    </Grid>
                    {selectedMovie.imdbId && (
                      <Grid item xs={6}>
                        <Typography
                          variant="body2"
                          sx={{
                            color: mode === "dark" ? "#94a3b8" : "#718096",
                          }}
                        >
                          IMDB ID
                        </Typography>
                        <Typography
                          variant="body1"
                          sx={{
                            fontWeight: 500,
                            color: mode === "dark" ? "#f1f5f9" : "#2d3748",
                          }}
                        >
                          {selectedMovie.imdbId}
                        </Typography>
                      </Grid>
                    )}
                  </Grid>
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions
              sx={{
                p: 3,
                backgroundColor:
                  mode === "dark" ? "rgba(15, 23, 42, 0.95)" : "white",
                borderTop:
                  mode === "dark"
                    ? "1px solid rgba(255, 255, 255, 0.1)"
                    : "1px solid #e2e8f0",
              }}
            >
              <Button
                onClick={handleCloseViewDialog}
                sx={{
                  color: mode === "dark" ? "#94a3b8" : "#2d3748",
                  borderColor:
                    mode === "dark" ? "rgba(255, 255, 255, 0.3)" : "#d1d5db",
                  "&:hover": {
                    backgroundColor:
                      mode === "dark"
                        ? "rgba(255, 255, 255, 0.1)"
                        : "rgba(0, 0, 0, 0.04)",
                  },
                }}
              >
                Close
              </Button>
              <Button
                variant="outlined"
                onClick={() => {
                  handleCloseViewDialog();
                  handleOpenEditDialog(selectedMovie);
                }}
                startIcon={<EditIcon />}
                sx={{
                  color: mode === "dark" ? "#94a3b8" : "#667eea",
                  borderColor:
                    mode === "dark"
                      ? "rgba(255, 255, 255, 0.3)"
                      : "rgba(102, 126, 234, 0.5)",
                  "&:hover": {
                    backgroundColor:
                      mode === "dark"
                        ? "rgba(255, 255, 255, 0.1)"
                        : "rgba(102, 126, 234, 0.1)",
                    borderColor:
                      mode === "dark" ? "rgba(255, 255, 255, 0.5)" : "#667eea",
                  },
                }}
              >
                Edit
              </Button>
              {selectedMovie.trailerUrl && (
                <Button
                  variant="contained"
                  color="primary"
                  href={selectedMovie.trailerUrl}
                  target="_blank"
                  startIcon={<ViewIcon />}
                  sx={{
                    background:
                      "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                    color: "white",
                    "&:hover": {
                      background:
                        "linear-gradient(135deg, #764ba2 0%, #667eea 100%)",
                      transform: "translateY(-2px)",
                      boxShadow: "0 8px 25px rgba(102, 126, 234, 0.4)",
                    },
                  }}
                >
                  Watch Trailer
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={deleteDialogOpen}
        onClose={handleCloseDeleteDialog}
        className="neu-dialog"
        PaperProps={{
          sx: {
            backgroundColor:
              mode === "dark" ? "rgba(15, 23, 42, 0.95)" : "white",
            color: mode === "dark" ? "#f1f5f9" : "#2d3748",
            border:
              mode === "dark" ? "1px solid rgba(255, 255, 255, 0.15)" : "none",
            backgroundImage: "none",
          },
        }}
      >
        <DialogTitle
          sx={{
            borderBottom:
              mode === "dark"
                ? "1px solid rgba(255, 255, 255, 0.1)"
                : "1px solid #e2e8f0",
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <WarningIcon color="error" />
            <Typography
              variant="h6"
              sx={{ color: mode === "dark" ? "#f1f5f9" : "#2d3748" }}
            >
              Confirm Delete
            </Typography>
          </Box>
        </DialogTitle>
        <DialogContent sx={{ py: 3 }}>
          <Typography sx={{ color: mode === "dark" ? "#cbd5e1" : "#4a5568" }}>
            Are you sure you want to delete this movie? This action cannot be
            undone.
          </Typography>
        </DialogContent>
        <DialogActions
          sx={{
            p: 3,
            borderTop:
              mode === "dark"
                ? "1px solid rgba(255, 255, 255, 0.1)"
                : "1px solid #e2e8f0",
          }}
        >
          <Button
            onClick={handleCloseDeleteDialog}
            sx={{
              color: mode === "dark" ? "#94a3b8" : "#2d3748",
              borderColor:
                mode === "dark" ? "rgba(255, 255, 255, 0.3)" : "#d1d5db",
              "&:hover": {
                backgroundColor:
                  mode === "dark"
                    ? "rgba(255, 255, 255, 0.1)"
                    : "rgba(0, 0, 0, 0.04)",
              },
            }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteMovie}
            color="error"
            variant="contained"
            startIcon={<DeleteIcon />}
            disabled={loading}
            sx={{
              backgroundColor: "#ef4444",
              "&:hover": {
                backgroundColor: "#dc2626",
                transform: "translateY(-2px)",
                boxShadow: "0 8px 25px rgba(239, 68, 68, 0.4)",
              },
              "&.Mui-disabled": {
                backgroundColor:
                  mode === "dark"
                    ? "rgba(255, 255, 255, 0.1)"
                    : "rgba(0, 0, 0, 0.12)",
                color:
                  mode === "dark"
                    ? "rgba(255, 255, 255, 0.3)"
                    : "rgba(0, 0, 0, 0.26)",
              },
            }}
          >
            Delete Movie
          </Button>
        </DialogActions>
      </Dialog>

      {/* More Actions Menu */}
      <Menu
        anchorEl={moreMenuAnchor}
        open={Boolean(moreMenuAnchor)}
        onClose={handleMenuClose}
        className="neu-menu"
        PaperProps={{
          sx: {
            backgroundColor:
              mode === "dark" ? "rgba(15, 23, 42, 0.95)" : "white",
            color: mode === "dark" ? "#f1f5f9" : "#2d3748",
            border:
              mode === "dark" ? "1px solid rgba(255, 255, 255, 0.15)" : "none",
            boxShadow:
              mode === "dark"
                ? "0 8px 32px rgba(0, 0, 0, 0.3)"
                : "0 8px 32px rgba(0, 0, 0, 0.1)",
          },
        }}
      >
        <MenuItem
          onClick={() => {
            const movie = movies.find((m) => m._id === selectedMovieId);
            if (movie) handleOpenViewDialog(movie);
            handleMenuClose();
          }}
          sx={{
            color: mode === "dark" ? "#f1f5f9" : "#2d3748",
            "&:hover": {
              backgroundColor:
                mode === "dark"
                  ? "rgba(255, 255, 255, 0.1)"
                  : "rgba(102, 126, 234, 0.1)",
            },
          }}
        >
          <ViewIcon fontSize="small" sx={{ mr: 1 }} /> View Details
        </MenuItem>
        <MenuItem
          onClick={() => {
            const movie = movies.find((m) => m._id === selectedMovieId);
            if (movie) handleOpenEditDialog(movie);
            handleMenuClose();
          }}
          sx={{
            color: mode === "dark" ? "#f1f5f9" : "#2d3748",
            "&:hover": {
              backgroundColor:
                mode === "dark"
                  ? "rgba(255, 255, 255, 0.1)"
                  : "rgba(102, 126, 234, 0.1)",
            },
          }}
        >
          <EditIcon fontSize="small" sx={{ mr: 1 }} /> Edit
        </MenuItem>
        <Divider
          sx={{
            backgroundColor:
              mode === "dark" ? "rgba(255, 255, 255, 0.1)" : "#e2e8f0",
          }}
        />
        <MenuItem
          onClick={() => {
            handleOpenDeleteDialog(selectedMovieId);
            handleMenuClose();
          }}
          sx={{
            color: "#ef4444",
            "&:hover": {
              backgroundColor:
                mode === "dark"
                  ? "rgba(239, 68, 68, 0.1)"
                  : "rgba(239, 68, 68, 0.1)",
            },
          }}
        >
          <DeleteIcon fontSize="small" sx={{ mr: 1 }} /> Delete
        </MenuItem>
      </Menu>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          elevation={6}
          variant="filled"
          sx={{
            backgroundColor:
              mode === "dark" ? "rgba(15, 23, 42, 0.95)" : undefined,
            border:
              mode === "dark"
                ? "1px solid rgba(255, 255, 255, 0.15)"
                : undefined,
            color: mode === "dark" ? "#f1f5f9" : undefined,
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default AdminDashboard;
