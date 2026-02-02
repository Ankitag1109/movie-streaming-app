import React, { useContext, useState, useEffect, useCallback } from "react";
import {
  Container,
  Grid,
  Typography,
  Box,
  Button,
  Card,
  CardContent,
  Avatar,
  IconButton,
  Paper,
  Chip,
  TextField,
  InputAdornment,
  CircularProgress,
  Alert,
  Tabs,
  Tab,
  TablePagination,
  Rating,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Snackbar,
  Slide,
  Fade,
  Grow,
  Zoom,
  LinearProgress,
  Tooltip,
  Slider,
} from "@mui/material";
import {
  Dashboard as DashboardIcon,
  Movie,
  Whatshot,
  History,
  Bookmark,
  Settings,
  ExitToApp,
  Person,
  Notifications,
  Search,
  TrendingUp,
  CalendarToday,
  AccessTime,
  Star,
  Sort,
  FilterList,
  Refresh,
  PlayArrow,
  Visibility,
  Share,
  Download,
  ThumbUp,
  Comment,
  ArrowForward,
  LocalFireDepartment,
  Timer,
  EmojiEvents,
  Language,
  Public,
  Theaters,
  VideoLibrary,
  Add,
  Remove,
  Tv,
  YouTube,
  VolumeUp,
  Schedule,
  Theaters as MovieIcon,
  StarBorder,
  Close,
  VolumeOff,
  VolumeUp as VolumeUpIcon,
  Fullscreen,
  PictureInPicture,
  Info,
  ImageNotSupported,
  PlayCircleOutline,
} from "@mui/icons-material";
import Favorite from "@mui/icons-material/Favorite";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import "./Dashboard.css";
import { useTheme } from "../context/ThemeContext";

const API_BASE_URL =
  process.env.REACT_APP_API_URL || "https://api.themoviedb.org/3";
const TMDB_API_KEY =
  process.env.REACT_APP_TMDB_API_KEY || "b7cd3340a794e5a2f35e3abb820b497f";
const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

const IMDB_TOP_250_IDS = [
  278, 238, 157336, 155, 120, 680, 389, 13, 1891, 122, 129, 550, 24428, 496243,
  27205, 424, 240, 372058, 696374, 497, 637, 11216, 324857, 767, 98, 603, 346,
  311, 769, 510,
];

const getDefaultPlaceholder = (title = "") => {
  const colors = [
    "#667eea",
    "#764ba2",
    "#ed8936",
    "#f5576c",
    "#f093fb",
    "#4fd1c5",
    "#38b2ac",
    "#dd6b20",
  ];

  const randomColor = colors[Math.floor(Math.random() * colors.length)];
  return `linear-gradient(135deg, ${randomColor} 0%, ${randomColor}80 100%)`;
};

const Dashboard = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("rating");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(9);
  const [loading, setLoading] = useState(true);
  const [movies, setMovies] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movieDialogOpen, setMovieDialogOpen] = useState(false);
  const [trailerDialogOpen, setTrailerDialogOpen] = useState(false);
  const [selectedTrailer, setSelectedTrailer] = useState(null);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [stats, setStats] = useState({
    totalMovies: 0,
    avgRating: 0,
    totalDuration: "N/A",
    watchlistCount: 0,
    topRatedCount: 0,
  });
  const [genres, setGenres] = useState([]);
  const [selectedGenres, setSelectedGenres] = useState([]);
  const [yearRange, setYearRange] = useState([1920, new Date().getFullYear()]);
  const [ratingFilter, setRatingFilter] = useState(0);
  const [sortOrder, setSortOrder] = useState("desc");
  const [trailerLoading, setTrailerLoading] = useState(false);
  const [trailerVolume, setTrailerVolume] = useState(0.7);
  const [isTrailerFullscreen, setIsTrailerFullscreen] = useState(false);
  const [apiStatus, setApiStatus] = useState("connecting");

  const getPosterUrl = (path, size = "w500") => {
    if (!path || path === "N/A") {
      return null;
    }
    return `${TMDB_IMAGE_BASE}/${size}${path}`;
  };

  const getBackdropUrl = (path, size = "w1280") => {
    if (!path || path === "N/A") {
      return null;
    }
    return `${TMDB_IMAGE_BASE}/${size}${path}`;
  };

  const getRandomGradientPlaceholder = (movieTitle = "") => {
    return getDefaultPlaceholder(movieTitle);
  };
  // Add this state variable after other useState declarations
  const { mode, toggleTheme, setTheme } = useTheme(); // Add this line

  const fetchMovies = useCallback(async () => {
    try {
      setLoading(true);
      setApiStatus("connecting");

      const moviePromises = IMDB_TOP_250_IDS.slice(0, 50).map(
        async (movieId, index) => {
          try {
            const response = await fetch(
              `${API_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=en-US&append_to_response=videos,credits`,
            );

            if (!response.ok) {
              console.warn(
                `Failed to fetch movie ${movieId}: ${response.status}`,
              );
              return null;
            }

            const movieData = await response.json();

            return {
              id: movieData.id.toString(),
              title: movieData.title,
              year: new Date(movieData.release_date).getFullYear(),
              rating: (movieData.vote_average || 0).toFixed(1),
              duration: `${movieData.runtime || 120} min`,
              genre: movieData.genres
                ? movieData.genres.map((g) => g.name)
                : [],
              description: movieData.overview || "No description available.",
              director:
                movieData.credits?.crew?.find((c) => c.job === "Director")
                  ?.name || "Unknown Director",
              cast:
                movieData.credits?.cast?.slice(0, 5).map((c) => c.name) || [],
              imdbId: movieData.imdb_id,
              poster: movieData.poster_path,
              backdrop: movieData.backdrop_path,
              votes: movieData.vote_count || 0,
              popularity: movieData.popularity || 0,
              isInWatchlist:
                localStorage.getItem(`watchlist_${movieData.id}`) === "true",
              isLiked: localStorage.getItem(`liked_${movieData.id}`) === "true",
              release_date: movieData.release_date,
              original_language: movieData.original_language,
              type: "Movie",
              status: movieData.status,
              runtime: movieData.runtime || 120,
              source: "TMDB",
              rank: index + 1,
              trailer:
                movieData.videos?.results?.find(
                  (v) => v.type === "Trailer" && v.site === "YouTube",
                )?.key || null,
              youtube_key: movieData.videos?.results?.find(
                (v) => v.type === "Trailer" && v.site === "YouTube",
              )?.key,
              color: getRandomGradientPlaceholder(movieData.title),
            };
          } catch (error) {
            console.error(`Error fetching movie ${movieId}:`, error);
            return null;
          }
        },
      );

      const results = await Promise.all(moviePromises);
      const validMovies = results.filter((movie) => movie !== null);

      if (validMovies.length === 0) {
        throw new Error("No movies could be loaded");
      }

      setMovies(validMovies);
      setFilteredMovies(validMovies);
      calculateStats(validMovies);

      const allGenres = validMovies
        .flatMap((movie) => movie.genre || [])
        .filter(
          (genre, index, self) =>
            genre && typeof genre === "string" && self.indexOf(genre) === index,
        )
        .sort();
      setGenres(allGenres);

      const savedWatchlist = validMovies.filter(
        (movie) => localStorage.getItem(`watchlist_${movie.id}`) === "true",
      );
      setWatchlist(savedWatchlist);

      const savedRecentlyViewed = JSON.parse(
        localStorage.getItem("recentlyViewed") || "[]",
      );
      setRecentlyViewed(savedRecentlyViewed.slice(0, 4));

      setLoading(false);
      setApiStatus("connected");

      setSnackbar({
        open: true,
        message: `🎬 Successfully loaded ${validMovies.length} movies from TMDB!`,
        severity: "success",
      });
    } catch (error) {
      console.error("Error fetching movies:", error);
      setApiStatus("disconnected");

      const cachedMovies = JSON.parse(
        localStorage.getItem("cachedMovies") || "[]",
      );
      if (cachedMovies.length > 0) {
        setMovies(cachedMovies);
        setFilteredMovies(cachedMovies);
        calculateStats(cachedMovies);

        setSnackbar({
          open: true,
          message: "Using cached movie data. Check your internet connection.",
          severity: "warning",
        });
      } else {
        const fallbackMovies = IMDB_TOP_250_IDS.slice(0, 30).map(
          (id, index) => ({
            id: id.toString(),
            title: `Movie ${index + 1}`,
            year: 2000 + (index % 24),
            rating: (7.5 + Math.random() * 2.5).toFixed(1),
            duration: `${90 + (index % 90)} min`,
            genre: ["Action", "Drama", "Comedy", "Thriller", "Sci-Fi"].slice(
              0,
              2 + (index % 3),
            ),
            description:
              "This is a sample movie description. The actual data could not be loaded from TMDB API.",
            director: "Sample Director",
            cast: ["Actor 1", "Actor 2", "Actor 3"],
            poster: null,
            backdrop: null,
            votes: Math.floor(Math.random() * 100000),
            isInWatchlist: false,
            isLiked: false,
            type: "Movie",
            source: "Local",
            rank: index + 1,
            trailer: null,
            color: getRandomGradientPlaceholder(`Movie ${index + 1}`),
          }),
        );

        setMovies(fallbackMovies);
        setFilteredMovies(fallbackMovies);
        calculateStats(fallbackMovies);

        setSnackbar({
          open: true,
          message: "Using local fallback data. Check your internet connection.",
          severity: "warning",
        });
      }

      setLoading(false);
    }
  }, []);

  const getTrailerUrl = (movie) => {
    if (movie.youtube_key) {
      return `https://www.youtube.com/embed/${movie.youtube_key}?autoplay=1&rel=0&modestbranding=1`;
    }

    if (movie.trailer) {
      return `https://www.youtube.com/embed/${movie.trailer}?autoplay=1&rel=0&modestbranding=1`;
    }

    return null;
  };

  const handlePlayTrailer = async (movie) => {
    setSelectedMovie(movie);

    const trailerUrl = getTrailerUrl(movie);

    if (trailerUrl) {
      setSelectedTrailer(trailerUrl);
      setTrailerDialogOpen(true);
    } else {
      try {
        setTrailerLoading(true);
        const searchQuery = encodeURIComponent(
          `${movie.title} ${movie.year} official trailer`,
        );
        const searchUrl = `https://www.youtube.com/results?search_query=${searchQuery}`;

        window.open(searchUrl, "_blank");

        setSnackbar({
          open: true,
          message: `Searching for "${movie.title}" trailer on YouTube...`,
          severity: "info",
        });
      } catch (error) {
        console.error("Error searching for trailer:", error);
        setSnackbar({
          open: true,
          message: "Trailer not available. Try searching on YouTube.",
          severity: "info",
        });
      } finally {
        setTrailerLoading(false);
      }
    }
  };

  const calculateStats = (movieList) => {
    const totalMovies = movieList.length;

    const avgRating =
      totalMovies > 0
        ? (
            movieList.reduce(
              (sum, movie) => sum + parseFloat(movie.rating || 0),
              0,
            ) / totalMovies
          ).toFixed(1)
        : "0.0";

    const watchlistCount = movieList.filter(
      (m) => localStorage.getItem(`watchlist_${m.id}`) === "true",
    ).length;

    const topRatedCount = movieList.filter(
      (m) => parseFloat(m.rating || 0) >= 8.0,
    ).length;

    setStats({
      totalMovies,
      avgRating,
      totalDuration: "N/A",
      watchlistCount,
      topRatedCount,
    });

    localStorage.setItem("cachedMovies", JSON.stringify(movieList));
  };

  useEffect(() => {
    fetchMovies();
  }, [fetchMovies]);

  useEffect(() => {
    let result = [...movies];

    switch (activeTab) {
      case 0:
        break;
      case 1:
        result = result.filter((movie) => parseFloat(movie.rating) >= 8.0);
        break;
      case 2:
        const currentYear = new Date().getFullYear();
        result = result.filter((movie) => movie.year >= currentYear - 5);
        break;
      case 3:
        result = result.filter((movie) => movie.isInWatchlist);
        break;
      default:
        break;
    }

    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        (movie) =>
          movie.title.toLowerCase().includes(query) ||
          (movie.description &&
            movie.description.toLowerCase().includes(query)) ||
          (movie.director && movie.director.toLowerCase().includes(query)) ||
          (movie.cast &&
            movie.cast.some(
              (actor) =>
                actor &&
                typeof actor === "string" &&
                actor.toLowerCase().includes(query),
            )) ||
          (movie.genre &&
            movie.genre.some(
              (genre) =>
                genre &&
                typeof genre === "string" &&
                genre.toLowerCase().includes(query),
            )),
      );
    }

    if (selectedGenres.length > 0) {
      result = result.filter((movie) =>
        selectedGenres.some(
          (genre) => movie.genre && movie.genre.includes(genre),
        ),
      );
    }

    result = result.filter(
      (movie) => movie.year >= yearRange[0] && movie.year <= yearRange[1],
    );

    if (ratingFilter > 0) {
      result = result.filter(
        (movie) => parseFloat(movie.rating) >= ratingFilter,
      );
    }

    result.sort((a, b) => {
      let aVal, bVal;

      switch (sortBy) {
        case "title":
          aVal = (a.title || "").toLowerCase();
          bVal = (b.title || "").toLowerCase();
          return sortOrder === "asc"
            ? aVal.localeCompare(bVal)
            : bVal.localeCompare(aVal);
        case "rating":
          aVal = parseFloat(a.rating || 0);
          bVal = parseFloat(b.rating || 0);
          break;
        case "year":
          aVal = a.year || 0;
          bVal = b.year || 0;
          break;
        case "rank":
          aVal = a.rank || 999;
          bVal = b.rank || 999;
          break;
        default:
          return 0;
      }

      return sortOrder === "asc" ? aVal - bVal : bVal - aVal;
    });

    setFilteredMovies(result);
    setPage(0);
  }, [
    movies,
    searchQuery,
    sortBy,
    sortOrder,
    activeTab,
    selectedGenres,
    yearRange,
    ratingFilter,
  ]);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
    setPage(0);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleViewMovie = async (movie) => {
    setSelectedMovie(movie);
    setMovieDialogOpen(true);

    const updatedRecentlyViewed = [
      movie,
      ...recentlyViewed.filter((m) => m.id !== movie.id),
    ].slice(0, 10);
    setRecentlyViewed(updatedRecentlyViewed);
    localStorage.setItem(
      "recentlyViewed",
      JSON.stringify(updatedRecentlyViewed),
    );
  };

  const handleAddToWatchlist = async (movieId) => {
    const movie = movies.find((m) => m.id === movieId);
    if (!movie) return;

    const isCurrentlyInWatchlist = movie.isInWatchlist;
    const newWatchlistStatus = !isCurrentlyInWatchlist;

    localStorage.setItem(`watchlist_${movieId}`, newWatchlistStatus.toString());

    setMovies((prev) =>
      prev.map((m) =>
        m.id === movieId ? { ...m, isInWatchlist: newWatchlistStatus } : m,
      ),
    );

    setFilteredMovies((prev) =>
      prev.map((m) =>
        m.id === movieId ? { ...m, isInWatchlist: newWatchlistStatus } : m,
      ),
    );

    if (newWatchlistStatus) {
      setWatchlist((prev) => [...prev, movie]);
    } else {
      setWatchlist((prev) => prev.filter((m) => m.id !== movieId));
    }

    setStats((prev) => ({
      ...prev,
      watchlistCount: newWatchlistStatus
        ? prev.watchlistCount + 1
        : Math.max(0, prev.watchlistCount - 1),
    }));

    setSnackbar({
      open: true,
      message: newWatchlistStatus
        ? `🎬 "${movie.title}" added to watchlist!`
        : `🗑️ "${movie.title}" removed from watchlist`,
      severity: newWatchlistStatus ? "success" : "info",
    });
  };

  const handleLikeMovie = (movieId) => {
    const movie = movies.find((m) => m.id === movieId);
    if (!movie) return;

    const isCurrentlyLiked = movie.isLiked;
    const newLikedStatus = !isCurrentlyLiked;

    if (newLikedStatus) {
      localStorage.setItem(`movie_${movieId}`, JSON.stringify(movie));
      localStorage.setItem(`liked_date_${movieId}`, new Date().toISOString());
    } else {
      localStorage.removeItem(`movie_${movieId}`);
      localStorage.removeItem(`liked_date_${movieId}`);
    }

    localStorage.setItem(`liked_${movieId}`, newLikedStatus.toString());

    setMovies((prev) =>
      prev.map((m) =>
        m.id === movieId ? { ...m, isLiked: newLikedStatus } : m,
      ),
    );

    setSnackbar({
      open: true,
      message: newLikedStatus
        ? `❤️ "${movie.title}" added to favorites!`
        : `💔 "${movie.title}" removed from favorites`,
      severity: "info",
    });
  };

  const handleShareMovie = async (movie) => {
    const shareData = {
      title: `${movie.title} (${movie.year})`,
      text: `Check out "${movie.title}" - Rating: ${movie.rating}/10`,
      url: `https://www.themoviedb.org/movie/${movie.id}`,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        console.log("Share cancelled:", err);
        fallbackShare(movie);
      }
    } else {
      fallbackShare(movie);
    }
  };
  // // Add this useEffect inside the Dashboard component (after other useEffects):
  // useEffect(() => {
  //   const handleThemeChange = (event) => {
  //     // The theme is already updated via ThemeContext
  //     // This just ensures Dashboard re-renders if needed
  //     console.log("Theme changed in Dashboard:", event.detail);
  //   };

  //   window.addEventListener("themeChanged", handleThemeChange);

  //   return () => {
  //     window.removeEventListener("themeChanged", handleThemeChange);
  //   };
  // }, []);
  // Add this useEffect to Dashboard.jsx (after other useEffects)
  // useEffect(() => {
  //   // Force theme update when component mounts or mode changes
  //   const forceThemeUpdate = () => {
  //     const isDark = mode === "dark";

  //     // Force update CSS variables
  //     const root = document.documentElement;

  //     if (isDark) {
  //       root.setAttribute("data-theme", "dark");
  //       document.body.classList.add("dark-mode");
  //       document.body.classList.remove("light-mode");

  //       // Force update all movie cards
  //       const movieCards = document.querySelectorAll(".neu-movie-card");
  //       movieCards.forEach((card) => {
  //         card.style.backgroundColor = "rgba(15, 23, 42, 0.95)";
  //         card.style.color = "#f1f5f9";
  //         card.style.borderColor = "rgba(255, 255, 255, 0.15)";
  //       });
  //     } else {
  //       root.setAttribute("data-theme", "light");
  //       document.body.classList.add("light-mode");
  //       document.body.classList.remove("dark-mode");
  //     }

  //     console.log("Theme forced to:", mode, "Movie cards:", movieCards.length);
  //   };

  //   forceThemeUpdate();

  //   // Also update when movies load
  //   if (movies.length > 0) {
  //     forceThemeUpdate();
  //   }
  // }, [mode, movies]); // Re-run when mode OR movies change
  // Replace the entire debug useEffect (around line 706) with:
  useEffect(() => {
    // Force theme update when component mounts or mode changes
    const forceThemeUpdate = () => {
      const isDark = mode === "dark";
      const root = document.documentElement;

      if (isDark) {
        root.setAttribute("data-theme", "dark");
        document.body.classList.add("dark-mode");
        document.body.classList.remove("light-mode");

        // Force update all movie cards - define movieCards inside the function
        const movieCards = document.querySelectorAll(".neu-movie-card");
        movieCards.forEach((card) => {
          if (card) {
            card.style.backgroundColor = "rgba(15, 23, 42, 0.95)";
            card.style.color = "#f1f5f9";
            card.style.borderColor = "rgba(255, 255, 255, 0.15)";
          }
        });

        console.log("Dark mode applied to", movieCards.length, "movie cards");
      } else {
        root.setAttribute("data-theme", "light");
        document.body.classList.add("light-mode");
        document.body.classList.remove("dark-mode");
      }
    };

    // Call on mount and when mode changes
    forceThemeUpdate();

    // Also update when movies load (optional)
    const timer = setTimeout(() => {
      forceThemeUpdate();
    }, 100);

    return () => clearTimeout(timer);
  }, [mode]); // Only depend on mode, not movies

  const fallbackShare = (movie) => {
    const shareText = `Check out "${movie.title}" (${movie.year})\nRating: ${movie.rating}/10\n\nhttps://www.themoviedb.org/movie/${movie.id}`;
    navigator.clipboard.writeText(shareText);
    setSnackbar({
      open: true,
      message: "🔗 Link copied to clipboard!",
      severity: "info",
    });
  };

  const handleCloseMovieDialog = () => {
    setMovieDialogOpen(false);
  };

  const handleCloseTrailerDialog = () => {
    setTrailerDialogOpen(false);
    setSelectedTrailer(null);
    setTrailerLoading(false);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleRefreshData = () => {
    setLoading(true);
    fetchMovies();
  };

  const handleGenreFilter = (genre) => {
    setSelectedGenres((prev) =>
      prev.includes(genre) ? prev.filter((g) => g !== genre) : [...prev, genre],
    );
  };

  const handleYearFilterChange = (event, newValue) => {
    setYearRange(newValue);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setSelectedGenres([]);
    setYearRange([1920, new Date().getFullYear()]);
    setRatingFilter(0);
    setActiveTab(0);
    setSortBy("rating");
    setSortOrder("desc");
    setSnackbar({
      open: true,
      message: "All filters cleared",
      severity: "info",
    });
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setSnackbar({
        open: true,
        message: `Found ${filteredMovies.length} results for "${searchQuery}"`,
        severity: "info",
      });
    }
  };

  const handleSortChange = (column) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortBy(column);
      setSortOrder("desc");
    }
  };

  const toggleFullscreen = () => {
    const trailerContainer = document.querySelector(".trailer-container");
    if (!document.fullscreenElement) {
      if (trailerContainer.requestFullscreen) {
        trailerContainer.requestFullscreen();
      }
      setIsTrailerFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
      setIsTrailerFullscreen(false);
    }
  };

  const statsCards = [
    {
      label: "Total Movies",
      value: stats.totalMovies.toString(),
      icon: <MovieIcon />,
      gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      description: "From TMDB Database",
      change: "Live Data",
    },
    {
      label: "Avg Rating",
      value: stats.avgRating,
      icon: <Star />,
      gradient: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
      description: "Out of 10 stars",
      change: parseFloat(stats.avgRating) >= 8.0 ? "Excellent" : "Good",
    },
    {
      label: "Watchlist",
      value: stats.watchlistCount.toString(),
      icon: <Bookmark />,
      gradient: "linear-gradient(135deg, #38a169 0%, #68d391 100%)",
      description: "Movies saved",
      change: watchlist.length > 0 ? `${watchlist.length} saved` : "0",
    },
    {
      label: "Top Rated",
      value: stats.topRatedCount.toString(),
      icon: <StarBorder />,
      gradient: "linear-gradient(135deg, #ed8936 0%, #f6ad55 100%)",
      description: "Rating ≥ 8.0",
      change: "Elite Collection",
    },
  ];

  const tabs = [
    "All Movies",
    "Top Rated (≥8.0)",
    "Recent Movies",
    "My Watchlist",
  ];

  const renderLoadingSkeleton = () => (
    <Box className="neu-loading-container">
      <CircularProgress size={80} thickness={4} className="loading-spinner" />
      <Typography variant="h5" className="loading-text">
        Fetching movies from TMDB...
      </Typography>
      <LinearProgress className="loading-bar" />
      <Typography variant="body2" color="textSecondary">
        Loading real-time movie data
      </Typography>
    </Box>
  );

  const renderNoResults = () => (
    <Paper className="neu-no-results-container">
      <Box className="no-results-content">
        <Search className="no-results-icon" />
        <Typography variant="h5" className="no-results-title">
          No movies found
        </Typography>
        <Typography className="no-results-subtitle">
          {selectedGenres.length > 0 || searchQuery || ratingFilter > 0
            ? "Try adjusting your filters or search query"
            : "No movies available. Please refresh."}
        </Typography>
        <Box sx={{ display: "flex", gap: 2, mt: 2 }}>
          {(selectedGenres.length > 0 || searchQuery || ratingFilter > 0) && (
            <Button
              variant="contained"
              onClick={handleClearFilters}
              startIcon={<Refresh />}
              className="clear-filters-btn"
            >
              Clear All Filters
            </Button>
          )}
          <Button
            variant="outlined"
            onClick={handleRefreshData}
            startIcon={<Refresh />}
            className="refresh-data-btn"
          >
            Refresh Data
          </Button>
        </Box>
      </Box>
    </Paper>
  );

  const formatDuration = (duration) => {
    if (!duration || duration === "N/A") return "N/A";
    if (typeof duration === "number") return `${duration} min`;
    return duration;
  };

  return (
    <div className="dashboard-container">
      {/* Animated Background Elements */}
      <div className="animated-bg-elements">
        <div className="bg-circle circle-1"></div>
        <div className="bg-circle circle-2"></div>
        <div className="bg-circle circle-3"></div>
      </div>
      {/* Dashboard Header */}
      {/* 
      <Tooltip
        title={
          mode === "light" ? "Switch to Dark Mode" : "Switch to Light Mode"
        }
      >
        <IconButton className="neu-action-btn" onClick={toggleTheme}>
          {mode === "light" ? (
            <span style={{ fontSize: "20px" }}>🌙</span>
          ) : (
            <span style={{ fontSize: "20px" }}>☀️</span>
          )}
        </IconButton>
      </Tooltip> */}
      <Grow in={true} timeout={800}>
        <Paper className="neu-dashboard-header" elevation={0}>
          <Container maxWidth="xl">
            <Box className="neu-header-content">
              <Box className="neu-user-info">
                <Avatar className="neu-user-avatar">
                  {user?.name?.charAt(0) || user?.email?.charAt(0) || "U"}
                </Avatar>
                <Box>
                  <Typography variant="h4" className="neu-welcome-text">
                    Welcome back, {user?.name || user?.email || "Movie Lover"}!
                  </Typography>
                  <Typography className="neu-user-role">
                    {user?.role === "admin"
                      ? "🎬 Movie Database Administrator"
                      : "🎥 Movie Explorer"}
                  </Typography>
                </Box>
              </Box>
              <Box className="neu-header-actions">
                {/* <form
                  onSubmit={handleSearchSubmit}
                  style={{ display: "flex", flexGrow: 1, maxWidth: "400px" }}
                >
                  <TextField
                    placeholder="Search movies..."
                    variant="outlined"
                    size="small"
                    className="neu-search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    fullWidth
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search className="search-icon" />
                        </InputAdornment>
                      ),
                      endAdornment: searchQuery && (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => setSearchQuery("")}
                          >
                            <Close fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </form> */}
                <form
                  onSubmit={handleSearchSubmit}
                  style={{ display: "flex", flexGrow: 1, maxWidth: "400px" }}
                >
                  <TextField
                    placeholder="Search movies..."
                    variant="outlined"
                    size="small"
                    className="neu-search-input"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    fullWidth
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        backgroundColor:
                          mode === "dark"
                            ? "rgba(255, 255, 255, 0.1)"
                            : "white",
                        color: mode === "dark" ? "#f1f5f9" : "inherit",
                        "&:hover": {
                          backgroundColor:
                            mode === "dark"
                              ? "rgba(255, 255, 255, 0.15)"
                              : "white",
                        },
                        "&.Mui-focused": {
                          backgroundColor:
                            mode === "dark"
                              ? "rgba(255, 255, 255, 0.2)"
                              : "white",
                        },
                      },
                      "& .MuiOutlinedInput-notchedOutline": {
                        borderColor:
                          mode === "dark"
                            ? "rgba(255, 255, 255, 0.2)"
                            : "rgba(0, 0, 0, 0.23)",
                      },
                      "& .MuiInputBase-input": {
                        color: mode === "dark" ? "#f1f5f9" : "inherit",
                      },
                      "& .MuiInputAdornment-root svg": {
                        color:
                          mode === "dark" ? "#cbd5e1" : "rgba(0, 0, 0, 0.54)",
                      },
                    }}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Search className="search-icon" />
                        </InputAdornment>
                      ),
                      endAdornment: searchQuery && (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => setSearchQuery("")}
                            sx={{
                              color: mode === "dark" ? "#cbd5e1" : "inherit",
                              "&:hover": {
                                backgroundColor:
                                  mode === "dark"
                                    ? "rgba(255, 255, 255, 0.1)"
                                    : "rgba(0, 0, 0, 0.04)",
                              },
                            }}
                          >
                            <Close fontSize="small" />
                          </IconButton>
                        </InputAdornment>
                      ),
                    }}
                  />
                </form>
                <Tooltip title="Refresh Data">
                  <IconButton
                    className="neu-action-btn"
                    onClick={handleRefreshData}
                    disabled={loading}
                  >
                    <Refresh />
                  </IconButton>
                </Tooltip>
                {/* Favorites Button */}
                <Button
                  variant="outlined"
                  startIcon={<Favorite />}
                  onClick={() => navigate("/favorites")}
                  className="neu-favorites-btn"
                  sx={{ mr: 1 }}
                >
                  Favorites
                </Button>

                <Tooltip title="Debug Theme">
                  <IconButton
                    className="neu-action-btn"
                    onClick={() => {
                      console.log("=== THEME DEBUG INFO ===");
                      console.log("Current mode:", mode);
                      console.log(
                        "Body data-theme:",
                        document.body.getAttribute("data-theme"),
                      );
                      console.log(
                        "HTML data-theme:",
                        document.documentElement.getAttribute("data-theme"),
                      );

                      // Check a movie card
                      const firstCard =
                        document.querySelector(".neu-movie-card");
                      if (firstCard) {
                        console.log("Card computed styles:", {
                          backgroundColor:
                            window.getComputedStyle(firstCard).backgroundColor,
                          color: window.getComputedStyle(firstCard).color,
                          background:
                            window.getComputedStyle(firstCard).background,
                        });
                      }

                      // Force re-render
                      setMovies([...movies]);
                    }}
                  >
                    <Info />
                  </IconButton>
                </Tooltip>
                <Tooltip title="Settings">
                  <IconButton
                    className="neu-action-btn"
                    onClick={() => navigate("/settings")}
                  >
                    <Settings />
                  </IconButton>
                </Tooltip>
                <Button
                  variant="outlined"
                  startIcon={<ExitToApp />}
                  onClick={handleLogout}
                  className="neu-logout-btn"
                >
                  Logout
                </Button>
              </Box>
            </Box>
          </Container>
        </Paper>
      </Grow>
      <Container maxWidth="xl" className="neu-main-content">
        <Grid container spacing={3} className="neu-stats-grid">
          {statsCards.map((stat, index) => (
            <Grid item xs={12} sm={6} lg={3} key={index}>
              <Slide direction="up" in={!loading} timeout={500 + index * 200}>
                <Card className="neu-stat-card">
                  <CardContent>
                    <Box
                      className="neu-stat-icon-container"
                      style={{ background: stat.gradient }}
                    >
                      {stat.icon}
                    </Box>
                    <Typography className="neu-stat-value">
                      {stat.value}
                    </Typography>
                    <Typography className="neu-stat-label">
                      {stat.label}
                    </Typography>
                    <Box className="stat-change-container">
                      <Typography className="stat-change positive">
                        {stat.change}
                      </Typography>
                      <Typography className="neu-stat-description">
                        {stat.description}
                      </Typography>
                    </Box>
                    <div className="stat-progress-bar">
                      <div
                        className="stat-progress-fill"
                        style={{
                          width: `${(index + 1) * 25}%`,
                          background: stat.gradient,
                        }}
                      ></div>
                    </div>
                  </CardContent>
                </Card>
              </Slide>
            </Grid>
          ))}
        </Grid>

        {/* Filters Section */}
        <Fade in={!loading} timeout={800}>
          <Paper className="neu-filters-container">
            <Box className="filters-header">
              <Typography variant="h6" className="filters-title">
                <FilterList className="section-icon" />
                Filter Movies
              </Typography>
              {(selectedGenres.length > 0 ||
                ratingFilter > 0 ||
                searchQuery ||
                activeTab !== 0) && (
                <Button
                  size="small"
                  onClick={handleClearFilters}
                  startIcon={<Refresh />}
                  className="clear-filters-btn"
                >
                  Clear Filters
                </Button>
              )}
            </Box>

            {/* Genre Filters */}
            <Box className="genre-filters">
              <Typography variant="subtitle2" className="filter-label">
                Genres:
              </Typography>
              <Box className="genre-chips">
                {genres.slice(0, 12).map((genre) => (
                  <Chip
                    key={genre}
                    label={genre}
                    onClick={() => handleGenreFilter(genre)}
                    className={`genre-chip ${selectedGenres.includes(genre) ? "selected" : ""}`}
                    size="small"
                    deleteIcon={
                      selectedGenres.includes(genre) ? <Remove /> : <Add />
                    }
                    onDelete={() => handleGenreFilter(genre)}
                  />
                ))}
                {genres.length > 12 && (
                  <Chip
                    label={`+${genres.length - 12} more`}
                    size="small"
                    variant="outlined"
                    className="more-chip"
                  />
                )}
              </Box>
            </Box>

            {/* Year and Rating Filters */}
            <Grid container spacing={2} className="advanced-filters">
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="subtitle2" className="filter-label">
                  Release Year: {yearRange[0]} - {yearRange[1]}
                </Typography>
                <Box sx={{ px: 2 }}>
                  <Slider
                    value={yearRange}
                    onChange={handleYearFilterChange}
                    valueLabelDisplay="auto"
                    min={1920}
                    max={new Date().getFullYear()}
                    className="year-slider"
                  />
                </Box>
              </Grid>
              <Grid item xs={12} sm={6} md={4}>
                <Typography variant="subtitle2" className="filter-label">
                  Minimum Rating:{" "}
                  {ratingFilter > 0 ? `${ratingFilter}+` : "Any"}
                </Typography>
                <Box className="rating-filter">
                  <Rating
                    value={ratingFilter}
                    onChange={(event, newValue) => setRatingFilter(newValue)}
                    precision={0.5}
                    size="medium"
                    max={10}
                  />
                  {ratingFilter > 0 && (
                    <Button
                      size="small"
                      onClick={() => setRatingFilter(0)}
                      className="clear-rating-btn"
                    >
                      Clear
                    </Button>
                  )}
                </Box>
              </Grid>
              <Grid item xs={12} md={4}>
                <Box className="sort-controls">
                  <Typography variant="subtitle2" className="filter-label">
                    Sort By
                  </Typography>
                  <FormControl size="small" fullWidth>
                    <Select
                      value={sortBy}
                      onChange={(e) => {
                        setSortBy(e.target.value);
                      }}
                    >
                      <MenuItem value="rating">
                        ⭐ Rating (High to Low)
                      </MenuItem>
                      <MenuItem value="title">📝 Title (A-Z)</MenuItem>
                      <MenuItem value="year">📅 Year (Newest)</MenuItem>
                      <MenuItem value="rank">🏆 IMDb Rank</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Grid>
            </Grid>
          </Paper>
        </Fade>

        {/* Tabs Section */}
        <Fade in={!loading} timeout={800}>
          <Paper className="neu-tabs-container">
            <Box className="tabs-header">
              <Typography variant="h5" className="tabs-title">
                <MovieIcon className="section-icon" />
                Browse Movies
              </Typography>
              <Chip
                icon={<EmojiEvents />}
                label={`${filteredMovies.length} Movies • ${apiStatus === "connected" ? "Live Data" : "Cached Data"}`}
                className="premium-chip"
              />
            </Box>
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              className="neu-tabs"
              variant="scrollable"
              scrollButtons="auto"
            >
              {tabs.map((tab, index) => (
                <Tab
                  key={index}
                  label={
                    <Box className="tab-label">
                      {tab}
                      {index === 3 && watchlist.length > 0 && (
                        <span className="tab-badge">{watchlist.length}</span>
                      )}
                    </Box>
                  }
                  className="neu-tab"
                  icon={
                    index === 1 ? (
                      <Star />
                    ) : index === 3 ? (
                      <Bookmark />
                    ) : index === 2 ? (
                      <CalendarToday />
                    ) : (
                      <MovieIcon />
                    )
                  }
                  iconPosition="start"
                />
              ))}
            </Tabs>
          </Paper>
        </Fade>

        {/* Movies Grid - 3 cards per row - FIXED */}
        {loading ? (
          renderLoadingSkeleton()
        ) : filteredMovies.length === 0 ? (
          renderNoResults()
        ) : (
          <>
            <Grid
              container
              spacing={2.5}
              className="neu-movies-grid"
              sx={{
                "& .MuiGrid-item": {
                  display: "flex",
                  flexDirection: "column",
                },
              }}
            >
              {filteredMovies
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((movie, index) => {
                  const posterUrl = getPosterUrl(movie.poster);
                  const backdropUrl = getBackdropUrl(movie.backdrop);

                  return (
                    <Grid item xs={12} sm={6} md={4} lg={4} key={movie.id}>
                      <Fade in={true} timeout={300 + index * 100}>
                        <Card className="neu-movie-card">
                          {/* Thumbnail Section with Rank Badge */}
                          <Box className="movie-thumbnail-container">
                            {/* Rank Badge */}
                            <Chip
                              label={`#${movie.rank || index + 1 + page * rowsPerPage}`}
                              className="movie-rank-badge"
                              size="small"
                              icon={<EmojiEvents fontSize="small" />}
                            />

                            {/* Thumbnail Image */}
                            <Box className="movie-thumbnail">
                              {posterUrl ? (
                                <img
                                  src={posterUrl}
                                  alt={movie.title}
                                  className="thumbnail-image"
                                  onError={(e) => {
                                    e.target.style.display = "none";
                                    const fallbackDiv =
                                      document.createElement("div");
                                    fallbackDiv.className =
                                      "thumbnail-fallback";
                                    fallbackDiv.style.background =
                                      movie.color ||
                                      getRandomGradientPlaceholder(movie.title);
                                    fallbackDiv.innerHTML = `<span>${movie.title.substring(0, 20)}</span>`;
                                    e.target.parentNode.appendChild(
                                      fallbackDiv,
                                    );
                                  }}
                                  loading="lazy"
                                />
                              ) : (
                                <div
                                  className="thumbnail-fallback"
                                  style={{
                                    background:
                                      movie.color ||
                                      getRandomGradientPlaceholder(movie.title),
                                  }}
                                >
                                  <span>{movie.title.substring(0, 20)}</span>
                                </div>
                              )}

                              {/* Thumbnail Overlay with Actions */}
                              <Box className="thumbnail-overlay">
                                {/* Play Button */}
                                <Button
                                  variant="contained"
                                  className="thumbnail-play-btn"
                                  startIcon={<PlayArrow />}
                                  onClick={() => handlePlayTrailer(movie)}
                                  size="small"
                                >
                                  Trailer
                                </Button>
                              </Box>

                              {/* Year Badge */}
                              <Chip
                                label={movie.year}
                                className="movie-year-badge"
                                size="small"
                              />
                            </Box>
                          </Box>

                          {/* Movie Info Section */}
                          <CardContent className="movie-card-content">
                            {/* Title */}
                            <Typography className="movie-title" gutterBottom>
                              {movie.title}
                            </Typography>

                            {/* Rating Section */}
                            <Box className="movie-rating-section">
                              <Box className="rating-stars">
                                <Rating
                                  value={parseFloat(movie.rating) / 2}
                                  precision={0.1}
                                  readOnly
                                  size="small"
                                />
                                <Typography className="rating-value">
                                  {movie.rating}/10
                                </Typography>
                              </Box>
                              {movie.votes > 0 && (
                                <Typography className="vote-count">
                                  ({Math.floor(movie.votes / 1000)}k votes)
                                </Typography>
                              )}
                            </Box>

                            {/* Genres */}
                            <Box className="movie-genres-tags">
                              {movie.genre &&
                                movie.genre
                                  .slice(0, 2)
                                  .map((genre, idx) => (
                                    <Chip
                                      key={idx}
                                      label={genre}
                                      size="small"
                                      className="genre-tag"
                                    />
                                  ))}
                              {movie.genre && movie.genre.length > 2 && (
                                <Chip
                                  label={`+${movie.genre.length - 2}`}
                                  size="small"
                                  className="genre-tag more"
                                />
                              )}
                            </Box>

                            {/* Duration and Type */}
                            <Box className="movie-meta-info">
                              <Box className="meta-item">
                                <AccessTime
                                  fontSize="small"
                                  className="meta-icon"
                                />
                                <Typography variant="caption">
                                  {formatDuration(movie.duration)}
                                </Typography>
                              </Box>
                              {movie.type && (
                                <Box className="meta-item">
                                  <MovieIcon
                                    fontSize="small"
                                    className="meta-icon"
                                  />
                                  <Typography variant="caption">
                                    {movie.type}
                                  </Typography>
                                </Box>
                              )}
                            </Box>

                            {/* Description */}
                            <Typography
                              className="movie-description"
                              variant="body2"
                            >
                              {movie.description
                                ? `${movie.description.substring(0, 100)}${movie.description.length > 100 ? "..." : ""}`
                                : "No description available."}
                            </Typography>

                            {/* Action Buttons */}
                            <Box className="movie-card-actions">
                              <Button
                                variant="outlined"
                                size="small"
                                startIcon={<Visibility />}
                                onClick={() => handleViewMovie(movie)}
                                className="view-details-btn"
                              >
                                Details
                              </Button>
                              <Button
                                variant="contained"
                                size="small"
                                startIcon={<PlayArrow />}
                                onClick={() => handlePlayTrailer(movie)}
                                className="play-trailer-btn"
                              >
                                Trailer
                              </Button>
                              <IconButton
                                size="small"
                                className={`watchlist-icon-btn ${movie.isInWatchlist ? "active" : ""}`}
                                onClick={() => handleAddToWatchlist(movie.id)}
                              >
                                <Bookmark fontSize="small" />
                              </IconButton>
                              <IconButton
                                size="small"
                                className={`like-icon-btn ${movie.isLiked ? "active" : ""}`}
                                onClick={() => handleLikeMovie(movie.id)}
                              >
                                <Favorite fontSize="small" />
                              </IconButton>
                            </Box>
                          </CardContent>
                        </Card>
                      </Fade>
                    </Grid>
                  );
                })}
            </Grid>
          </>
        )}

        {/* Main Content Section */}
        {!loading && (
          <div className="dashboard-main-content">
            {/* Recently Viewed Section */}
            <div className="recently-viewed-section">
              <Box className="recently-viewed-header">
                <Typography variant="h6" className="recently-viewed-title">
                  <History className="section-icon" />
                  Recently Viewed
                </Typography>
                {recentlyViewed.length > 0 && (
                  <Button
                    size="small"
                    onClick={() => {
                      setRecentlyViewed([]);
                      localStorage.removeItem("recentlyViewed");
                    }}
                    className="recently-viewed-clear-btn"
                  >
                    Clear History
                  </Button>
                )}
              </Box>

              {recentlyViewed.length > 0 ? (
                <div className="recently-viewed-grid">
                  {recentlyViewed.map((movie, index) => {
                    const posterUrl = getPosterUrl(movie.poster);
                    return (
                      <div className="recently-viewed-item" key={movie.id}>
                        <div
                          className="recently-viewed-poster"
                          onClick={() => handleViewMovie(movie)}
                        >
                          {posterUrl ? (
                            <img
                              src={posterUrl}
                              alt={movie.title}
                              onError={(e) => {
                                e.target.style.display = "none";
                                const fallbackDiv =
                                  document.createElement("div");
                                fallbackDiv.className =
                                  "recent-poster-fallback";
                                fallbackDiv.innerHTML = `<span>${movie.title.substring(0, 15)}</span>`;
                                e.target.parentNode.appendChild(fallbackDiv);
                              }}
                              loading="lazy"
                            />
                          ) : (
                            <Box className="recent-poster-fallback">
                              <Typography
                                variant="caption"
                                className="recent-fallback-text"
                              >
                                {movie.title.substring(0, 15)}
                              </Typography>
                            </Box>
                          )}
                          <div className="recently-viewed-overlay">
                            <IconButton
                              size="small"
                              className="recently-viewed-play-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                handlePlayTrailer(movie);
                              }}
                            >
                              <PlayArrow />
                            </IconButton>
                          </div>
                        </div>
                        <Box className="recently-viewed-content">
                          <Typography className="recently-viewed-movie-title">
                            {movie.title}
                          </Typography>
                          <Box className="recently-viewed-rating">
                            <Rating
                              className="recently-viewed-stars"
                              value={parseFloat(movie.rating) / 2}
                              precision={0.1}
                              readOnly
                            />
                            <span className="recently-viewed-rating-value">
                              {movie.rating}
                            </span>
                          </Box>
                          <Typography className="recently-viewed-viewed-text">
                            <AccessTime fontSize="small" />
                            Viewed{" "}
                            {index === 0
                              ? "2h ago"
                              : index === 1
                                ? "5h ago"
                                : "1d ago"}
                          </Typography>
                        </Box>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <Box className="empty-recent">
                  <History className="empty-icon" />
                  <Typography>No recently viewed movies</Typography>
                  <Button
                    size="small"
                    onClick={() => setActiveTab(0)}
                    startIcon={<MovieIcon />}
                  >
                    Browse Movies
                  </Button>
                </Box>
              )}
            </div>
            {/* Pagination */}
            <Paper className="neu-pagination-container">
              <TablePagination
                rowsPerPageOptions={[9, 18, 27, 54]}
                component="div"
                count={filteredMovies.length}
                rowsPerPage={rowsPerPage}
                page={page}
                onPageChange={handleChangePage}
                onRowsPerPageChange={handleChangeRowsPerPage}
                className="neu-pagination"
                labelRowsPerPage="Movies per page:"
                labelDisplayedRows={({ from, to, count }) =>
                  `${from}-${to} of ${count} movies`
                }
              />
            </Paper>
          </div>
        )}
      </Container>
      {/* Movie Details Dialog */}
      <Dialog
        open={movieDialogOpen}
        onClose={handleCloseMovieDialog}
        maxWidth="md"
        fullWidth
        TransitionComponent={Slide}
        TransitionProps={{ direction: "up" }}
        className="movie-details-dialog"
      >
        {selectedMovie &&
          (() => {
            const posterUrl = getPosterUrl(selectedMovie.poster);
            const backdropUrl = getBackdropUrl(selectedMovie.backdrop);

            return (
              <>
                <DialogTitle
                  className="movie-dialog-title"
                  style={{
                    backgroundImage: backdropUrl
                      ? `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.9)), url(${backdropUrl})`
                      : `linear-gradient(135deg, #667eea 0%, #764ba2 50%, #764ba2 100%)`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }}
                >
                  <Box className="movie-title-content">
                    <Chip
                      label="NEW RELEASE"
                      color="error"
                      size="small"
                      className="dialog-release-badge"
                    />
                    <Typography variant="h4" className="dialog-movie-title">
                      {selectedMovie.title}
                    </Typography>
                    <Typography
                      variant="subtitle1"
                      className="dialog-movie-subtitle"
                    >
                      {selectedMovie.year} •{" "}
                      {formatDuration(selectedMovie.duration)} •{" "}
                      {selectedMovie.genre?.[0] || "Movie"}
                    </Typography>

                    {/* Movie Metadata Chips */}
                    <Box className="movie-metadata-chips">
                      <Chip
                        label={`${selectedMovie.year}`}
                        className="metadata-chip"
                        icon={<CalendarToday fontSize="small" />}
                      />
                      <Chip
                        label={formatDuration(selectedMovie.duration)}
                        className="metadata-chip"
                        icon={<AccessTime fontSize="small" />}
                      />
                      {selectedMovie.genre?.slice(0, 2).map((genre, idx) => (
                        <Chip
                          key={idx}
                          label={genre}
                          className="metadata-chip"
                        />
                      ))}
                    </Box>

                    <Box className="dialog-header-actions">
                      <Button
                        variant="contained"
                        startIcon={<PlayArrow />}
                        onClick={() => handlePlayTrailer(selectedMovie)}
                        className="dialog-play-btn"
                      >
                        {getTrailerUrl(selectedMovie)
                          ? "Play Trailer"
                          : "Search Trailer"}
                      </Button>
                      <Button
                        variant="outlined"
                        startIcon={<Info />}
                        className="dialog-info-btn"
                        onClick={() =>
                          window.open(
                            `https://www.themoviedb.org/movie/${selectedMovie.id}`,
                            "_blank",
                          )
                        }
                      >
                        More Info
                      </Button>
                      <IconButton
                        className={`dialog-watchlist-btn ${selectedMovie.isInWatchlist ? "active" : ""}`}
                        onClick={() => handleAddToWatchlist(selectedMovie.id)}
                      >
                        <Bookmark />
                      </IconButton>
                      <IconButton
                        className={`dialog-like-btn ${selectedMovie.isLiked ? "active" : ""}`}
                        onClick={() => handleLikeMovie(selectedMovie.id)}
                      >
                        <Favorite />
                      </IconButton>
                    </Box>

                    {/* Star Rating */}
                    <Box className="dialog-rating-container">
                      <Rating
                        value={parseFloat(selectedMovie.rating) / 2}
                        precision={0.1}
                        readOnly
                        size="large"
                        className="dialog-rating-stars"
                      />
                      <Typography className="dialog-rating-value">
                        {selectedMovie.rating}/10
                      </Typography>
                      <Typography className="dialog-rating-votes">
                        ({selectedMovie.votes?.toLocaleString() || "0"} votes)
                      </Typography>
                      {selectedMovie.rank && (
                        <Chip
                          label={`IMDb Rank #${selectedMovie.rank}`}
                          className="dialog-rank-chip"
                        />
                      )}
                    </Box>
                  </Box>
                </DialogTitle>

                <DialogContent>
                  <Grid container spacing={3}>
                    <Grid item xs={12} md={4}>
                      <Box className="dialog-poster-container">
                        <div
                          className="dialog-poster"
                          style={{
                            backgroundImage: posterUrl
                              ? `url(${posterUrl})`
                              : selectedMovie.color ||
                                getRandomGradientPlaceholder(
                                  selectedMovie.title,
                                ),
                          }}
                        >
                          {!posterUrl && (
                            <Box className="dialog-poster-fallback">
                              <Typography
                                variant="h5"
                                className="dialog-fallback-text"
                              >
                                {selectedMovie.title}
                              </Typography>
                            </Box>
                          )}
                        </div>

                        {/* Cast Section */}
                        {selectedMovie.cast &&
                          selectedMovie.cast.length > 0 && (
                            <Box className="cast-section">
                              <Typography
                                variant="subtitle2"
                                className="cast-title"
                              >
                                Starring:
                              </Typography>
                              <Box className="cast-list">
                                {selectedMovie.cast
                                  .slice(0, 3)
                                  .map((actor, idx) => (
                                    <Chip
                                      key={idx}
                                      label={actor}
                                      className="cast-chip"
                                      size="small"
                                    />
                                  ))}
                              </Box>
                            </Box>
                          )}
                      </Box>
                    </Grid>

                    <Grid item xs={12} md={8}>
                      <Box className="movie-details">
                        {/* Overview Section */}
                        <Box className="detail-section">
                          <Typography
                            variant="h6"
                            gutterBottom
                            className="detail-section-title"
                          >
                            Overview
                          </Typography>
                          <Typography
                            variant="body1"
                            paragraph
                            className="detail-section-content"
                          >
                            {selectedMovie.description ||
                              "No description available."}
                          </Typography>
                        </Box>

                        {/* Movie Details Section */}
                        <Box className="detail-section">
                          <Typography
                            variant="h6"
                            gutterBottom
                            className="detail-section-title"
                          >
                            Movie Details
                          </Typography>
                          <Grid container spacing={2}>
                            <Grid item xs={6} sm={4}>
                              <Typography
                                variant="body2"
                                className="detail-label"
                              >
                                Director
                              </Typography>
                              <Typography className="detail-value">
                                {selectedMovie.director || "Unknown"}
                              </Typography>
                            </Grid>
                            <Grid item xs={6} sm={4}>
                              <Typography
                                variant="body2"
                                className="detail-label"
                              >
                                Release Year
                              </Typography>
                              <Typography className="detail-value">
                                {selectedMovie.year}
                              </Typography>
                            </Grid>
                            <Grid item xs={6} sm={4}>
                              <Typography
                                variant="body2"
                                className="detail-label"
                              >
                                Duration
                              </Typography>
                              <Typography className="detail-value">
                                {formatDuration(selectedMovie.duration)}
                              </Typography>
                            </Grid>
                            <Grid item xs={6} sm={4}>
                              <Typography
                                variant="body2"
                                className="detail-label"
                              >
                                Language
                              </Typography>
                              <Typography className="detail-value">
                                {selectedMovie.original_language?.toUpperCase() ||
                                  "English"}
                              </Typography>
                            </Grid>
                            <Grid item xs={6} sm={4}>
                              <Typography
                                variant="body2"
                                className="detail-label"
                              >
                                Type
                              </Typography>
                              <Typography className="detail-value">
                                {selectedMovie.type || "Feature Film"}
                              </Typography>
                            </Grid>
                            <Grid item xs={6} sm={4}>
                              <Typography
                                variant="body2"
                                className="detail-label"
                              >
                                Source
                              </Typography>
                              <Typography className="detail-value">
                                {selectedMovie.source || "TMDB"}
                              </Typography>
                            </Grid>
                          </Grid>
                        </Box>

                        {/* Genres Section */}
                        {selectedMovie.genre &&
                          selectedMovie.genre.length > 0 && (
                            <Box className="detail-section">
                              <Typography
                                variant="h6"
                                gutterBottom
                                className="detail-section-title"
                              >
                                Genres
                              </Typography>
                              <Box className="genre-list">
                                {selectedMovie.genre.map((genre, idx) => (
                                  <Chip
                                    key={idx}
                                    label={genre}
                                    className="detail-genre-chip"
                                  />
                                ))}
                              </Box>
                            </Box>
                          )}

                        {/* Additional Info */}
                        <Box className="detail-section">
                          <Typography
                            variant="h6"
                            gutterBottom
                            className="detail-section-title"
                          >
                            Additional Information
                          </Typography>
                          <Grid container spacing={2}>
                            <Grid item xs={6} sm={4}>
                              <Typography
                                variant="body2"
                                className="detail-label"
                              >
                                Status
                              </Typography>
                              <Typography className="detail-value">
                                {selectedMovie.status || "Released"}
                              </Typography>
                            </Grid>
                            <Grid item xs={6} sm={4}>
                              <Typography
                                variant="body2"
                                className="detail-label"
                              >
                                Popularity
                              </Typography>
                              <Typography className="detail-value">
                                {selectedMovie.popularity
                                  ? Math.round(selectedMovie.popularity)
                                  : "N/A"}
                              </Typography>
                            </Grid>
                            <Grid item xs={6} sm={4}>
                              <Typography
                                variant="body2"
                                className="detail-label"
                              >
                                IMDb ID
                              </Typography>
                              <Typography className="detail-value">
                                {selectedMovie.imdbId || "N/A"}
                              </Typography>
                            </Grid>
                          </Grid>
                        </Box>
                      </Box>
                    </Grid>
                  </Grid>
                </DialogContent>

                <DialogActions className="dialog-actions">
                  <Button
                    onClick={handleCloseMovieDialog}
                    className="dialog-close-btn"
                  >
                    Close
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<Share />}
                    onClick={() => handleShareMovie(selectedMovie)}
                    className="dialog-share-btn"
                  >
                    Share
                  </Button>
                  <Button
                    variant="contained"
                    className="dialog-watch-btn"
                    startIcon={<PlayArrow />}
                    onClick={() => handlePlayTrailer(selectedMovie)}
                  >
                    {getTrailerUrl(selectedMovie)
                      ? "Play Trailer"
                      : "Search Trailer"}
                  </Button>
                </DialogActions>
              </>
            );
          })()}
      </Dialog>
      {/* Trailer Dialog */}
      <Dialog
        open={trailerDialogOpen}
        onClose={handleCloseTrailerDialog}
        maxWidth="lg"
        fullWidth
        fullScreen={isTrailerFullscreen}
        TransitionComponent={Slide}
        className="trailer-dialog"
      >
        <DialogTitle className="trailer-dialog-title">
          <Typography variant="h6">
            {selectedMovie
              ? `${selectedMovie.title} (${selectedMovie.year}) - Trailer`
              : "Movie Trailer"}
          </Typography>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <IconButton
              size="small"
              onClick={() => setTrailerVolume(trailerVolume === 0 ? 0.7 : 0)}
            >
              {trailerVolume === 0 ? <VolumeOff /> : <VolumeUpIcon />}
            </IconButton>
            <IconButton size="small" onClick={toggleFullscreen}>
              <Fullscreen />
            </IconButton>
            <IconButton size="small" onClick={handleCloseTrailerDialog}>
              <Close />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          {selectedTrailer ? (
            <Box className="trailer-container">
              <iframe
                src={selectedTrailer}
                title="Movie Trailer"
                className="trailer-iframe"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                frameBorder="0"
              ></iframe>
              {selectedMovie && (
                <Box className="trailer-info">
                  <Typography variant="subtitle1">
                    Now Playing: {selectedMovie.title}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Trailer loaded from YouTube
                  </Typography>
                </Box>
              )}
            </Box>
          ) : (
            <Box className="trailer-loading">
              <PlayCircleOutline className="trailer-icon" />
              <Typography variant="h6">Trailer Search</Typography>
              <Typography variant="body2">
                Click "Search Trailer" to find this movie's trailer on YouTube
              </Typography>
              <Button
                variant="contained"
                onClick={() => {
                  if (selectedMovie) {
                    const searchQuery = encodeURIComponent(
                      `${selectedMovie.title} ${selectedMovie.year} official trailer`,
                    );
                    window.open(
                      `https://www.youtube.com/results?search_query=${searchQuery}`,
                      "_blank",
                    );
                  }
                }}
                startIcon={<YouTube />}
                sx={{ mt: 2 }}
              >
                Search on YouTube
              </Button>
            </Box>
          )}
        </DialogContent>
      </Dialog>
      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        TransitionComponent={Slide}
        anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        className="custom-snackbar-container"
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          className="custom-snackbar"
          icon={false}
        >
          <Box className="snackbar-content">
            <Typography variant="body2">{snackbar.message}</Typography>
          </Box>
        </Alert>
      </Snackbar>
    </div>
  );
};

export default Dashboard;
