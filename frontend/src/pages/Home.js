import React, { useState, useEffect, useContext, useRef } from "react";
import {
  Container,
  Typography,
  Chip,
  Rating,
  Button,
  IconButton,
  TextField,
  InputAdornment,
  Avatar,
  Snackbar,
  Alert,
  Dialog,
  DialogContent,
  useTheme,
  Tooltip,
} from "@mui/material";
import {
  Movie as MovieIcon,
  CalendarToday,
  AccessTime,
  Star,
  Search as SearchIcon,
  FavoriteBorder,
  Favorite,
  PlayArrow,
  BookmarkBorder,
  Bookmark,
  Whatshot,
  LocalFireDepartment,
  MovieFilter,
  Theaters,
  Person,
  EmojiEvents,
  Science,
  History,
  FamilyRestroom,
  FiberNew,
  TheaterComedy,
  Add,
  Info,
  ThumbUp,
  Share,
  ArrowForward,
  NavigateNext,
  Stars,
  Close,
  VolumeOff,
  VolumeDown,
  Fullscreen,
  Notifications,
  NotificationsActive,
  Group,
  Shield,
  Speed,
  Queue,
  Brightness4,
  Brightness7,
} from "@mui/icons-material";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { useThemeMode } from "../context/ThemeContext";
import "./Home.css";

const Home = () => {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [heroMovie, setHeroMovie] = useState(null);
  const [nowPlaying, setNowPlaying] = useState([]);
  const [comingSoon, setComingSoon] = useState([]);
  const [topRated, setTopRated] = useState([]);
  const [popularGenres, setPopularGenres] = useState([]);
  const [userActivity, setUserActivity] = useState([]);
  const [currentTrailer, setCurrentTrailer] = useState(null);
  const [trailerDialogOpen, setTrailerDialogOpen] = useState(false);
  const [volume, setVolume] = useState(0.5);
  const [isMuted, setIsMuted] = useState(false);
  const [notifications, setNotifications] = useState({});
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [watchlist, setWatchlist] = useState(new Set());
  const [likedMovies, setLikedMovies] = useState(new Set());

  const { user } = useContext(AuthContext);
  const { mode, toggleTheme } = useThemeMode();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const trailerVideoRef = useRef(null);
  const theme = useTheme();

  const categories = [
    { id: "all", name: "All", icon: <MovieIcon /> },
    { id: "action", name: "Action", icon: <LocalFireDepartment /> },
    { id: "adventure", name: "Adventure", icon: <Theaters /> },
    { id: "drama", name: "Drama", icon: <TheaterComedy /> },
    { id: "mystery", name: "Mystery", icon: <EmojiEvents /> },
    { id: "sci-fi", name: "Sci-Fi", icon: <Science /> },
    { id: "thriller", name: "Thriller", icon: <Whatshot /> },
    { id: "romance", name: "Romance", icon: <FavoriteBorder /> },
    { id: "comedy", name: "Comedy", icon: <TheaterComedy /> },
  ];

  const mockMovies = [
    {
      id: 1,
      title: "The Last Adventure",
      year: 2024,
      rating: 8.9,
      duration: "2h 28m",
      genre: ["Action", "Adventure", "Sci-Fi"],
      director: "Alex Rivera",
      description:
        "A thrilling journey through uncharted territories where heroes face their ultimate challenge.",
      votes: 125000,
      poster:
        "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=300&h=450&fit=crop",
      trailer:
        "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
      quality: "4K UHD",
      languages: ["English", "Spanish", "French"],
      subtitles: ["English", "Spanish", "French", "German"],
      ageRating: "PG-13",
      cast: ["Chris Evans", "Scarlett Johansson", "Tom Hardy"],
      isFeatured: true,
      isNew: true,
      isTrending: true,
      views: "2.5M",
      uploadDate: "2 days ago",
    },
    {
      id: 2,
      title: "Echoes of Time",
      year: 2024,
      rating: 8.7,
      duration: "2h 15m",
      genre: ["Drama", "Mystery"],
      director: "Sophia Chen",
      description:
        "A mysterious time-travel drama that explores the consequences of altering the past.",
      votes: 98000,
      poster:
        "https://images.unsplash.com/photo-1489599809516-9827b6d1cf13?w=300&h=450&fit=crop",
      trailer:
        "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
      quality: "HD",
      languages: ["English", "Mandarin"],
      subtitles: ["English", "Mandarin", "Japanese"],
      ageRating: "PG-13",
      cast: ["Emma Stone", "Michael B. Jordan", "Zendaya"],
      isNew: true,
      isTrending: true,
      views: "1.8M",
      uploadDate: "1 week ago",
    },
    {
      id: 3,
      title: "Midnight in Paris",
      year: 2023,
      rating: 8.5,
      duration: "1h 58m",
      genre: ["Romance", "Comedy"],
      director: "Jean-Luc Bernard",
      description:
        "A romantic comedy set in the magical streets of Paris at midnight.",
      votes: 156000,
      poster:
        "https://images.unsplash.com/photo-1542204165-65bf26472b9b?w=300&h=450&fit=crop",
      trailer:
        "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
      quality: "HD",
      languages: ["English", "French"],
      subtitles: ["English", "French", "Italian"],
      ageRating: "PG",
      cast: ["Timothée Chalamet", "Anya Taylor-Joy", "Oscar Isaac"],
      isPopular: true,
      views: "3.2M",
      uploadDate: "1 month ago",
    },
    {
      id: 4,
      title: "Shadow Protocol",
      year: 2024,
      rating: 8.6,
      duration: "2h 45m",
      genre: ["Thriller", "Action"],
      director: "Michael Bay",
      description:
        "A covert agent must prevent a global cyber-attack in this high-stakes thriller.",
      votes: 89000,
      poster:
        "https://images.unsplash.com/photo-1518173835740-f5d14111d76a?w=300&h=450&fit=crop",
      trailer:
        "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
      quality: "4K UHD",
      languages: ["English"],
      subtitles: ["English", "Spanish", "Arabic"],
      ageRating: "R",
      cast: ["Dwayne Johnson", "Gal Gadot", "Ryan Reynolds"],
      isTrending: true,
      views: "1.5M",
      uploadDate: "3 days ago",
    },
    {
      id: 5,
      title: "Arctic Dreams",
      year: 2023,
      rating: 8.8,
      duration: "2h 12m",
      genre: ["Adventure", "Drama"],
      director: "Christopher Nolan",
      description:
        "An expedition team faces nature's ultimate challenge in the frozen Arctic.",
      votes: 145000,
      poster:
        "https://images.unsplash.com/photo-1554080353-a576cf803bda?w=300&h=450&fit=crop",
      trailer:
        "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
      quality: "4K UHD",
      languages: ["English"],
      subtitles: ["English", "Russian", "Norwegian"],
      ageRating: "PG-13",
      cast: ["Leonardo DiCaprio", "Jennifer Lawrence", "Robert Downey Jr."],
      isFeatured: true,
      views: "2.8M",
      uploadDate: "2 months ago",
    },
  ];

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

    loadContent();
    loadGenres();
    simulateUserActivity();
    const savedWatchlist = localStorage.getItem("watchlist");
    const savedLiked = localStorage.getItem("likedMovies");
    if (savedWatchlist) setWatchlist(new Set(JSON.parse(savedWatchlist)));
    if (savedLiked) setLikedMovies(new Set(JSON.parse(savedLiked)));
  }, [mode]);

  const loadContent = () => {
    setLoading(true);
    setTimeout(() => {
      const featured = mockMovies.find((movie) => movie.isFeatured);
      const trending = mockMovies.filter((movie) => movie.isTrending);
      const newReleases = mockMovies.filter((movie) => movie.isNew);
      const popular = mockMovies.filter((movie) => movie.isPopular);

      setHeroMovie(featured);
      setCurrentTrailer(featured?.trailer);
      setMovies(trending);
      setNowPlaying(trending);
      setComingSoon(newReleases);
      setTopRated(popular);
      setLoading(false);
    }, 1000);
  };

  const loadGenres = () => {
    const allGenres = mockMovies.flatMap((movie) => movie.genre);
    const uniqueGenres = [...new Set(allGenres)];
    setPopularGenres(uniqueGenres.slice(0, 8));
  };

  const simulateUserActivity = () => {
    const activity = [
      {
        user: "MovieFan42",
        action: "started watching",
        movie: "The Last Adventure",
        time: "2 min ago",
      },
      {
        user: "Cinephile99",
        action: "added to watchlist",
        movie: "Echoes of Time",
        time: "5 min ago",
      },
      {
        user: "FilmBuff77",
        action: "rated 5 stars",
        movie: "Midnight in Paris",
        time: "10 min ago",
      },
      {
        user: "ScreenKing",
        action: "shared",
        movie: "Shadow Protocol",
        time: "15 min ago",
      },
    ];
    setUserActivity(activity);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      const filtered = mockMovies.filter(
        (movie) =>
          movie.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          movie.genre.some((g) =>
            g.toLowerCase().includes(searchQuery.toLowerCase()),
          ) ||
          movie.cast.some((c) =>
            c.toLowerCase().includes(searchQuery.toLowerCase()),
          ),
      );
      setMovies(filtered);
      setSnackbar({
        open: true,
        message: `Found ${filtered.length} results for "${searchQuery}"`,
        severity: "info",
      });
    } else {
      setMovies(nowPlaying);
    }
  };

  const handleCategorySelect = (categoryId) => {
    setSelectedCategory(categoryId);
    if (categoryId === "all") {
      setMovies(nowPlaying);
    } else {
      const searchCategory = categoryId === "sci-fi" ? "sci-fi" : categoryId;
      const filtered = mockMovies.filter((movie) =>
        movie.genre.some(
          (g) =>
            g.toLowerCase().replace(/\s+/g, "-") === searchCategory ||
            g.toLowerCase().includes(searchCategory),
        ),
      );
      setMovies(filtered);
    }
  };

  const handlePlayTrailer = (movie) => {
    setCurrentTrailer(movie.trailer);
    setTrailerDialogOpen(true);
  };

  const handleCloseTrailer = () => {
    setTrailerDialogOpen(false);
    if (trailerVideoRef.current) {
      trailerVideoRef.current.pause();
    }
  };

  const toggleMute = () => {
    setIsMuted(!isMuted);
    if (trailerVideoRef.current) {
      trailerVideoRef.current.muted = !isMuted;
    }
  };

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value);
    setVolume(newVolume);
    if (trailerVideoRef.current) {
      trailerVideoRef.current.volume = newVolume;
    }
  };

  const handleNotifyMe = (movieId) => {
    setNotifications((prev) => ({
      ...prev,
      [movieId]: !prev[movieId],
    }));

    if (!notifications[movieId]) {
      setSnackbar({
        open: true,
        message: "You'll be notified when this movie is available!",
        severity: "success",
      });
    } else {
      setSnackbar({
        open: true,
        message: "Notification removed",
        severity: "info",
      });
    }
  };

  const toggleWatchlist = (movieId) => {
    const newWatchlist = new Set(watchlist);
    if (newWatchlist.has(movieId)) {
      newWatchlist.delete(movieId);
      setSnackbar({
        open: true,
        message: "Removed from watchlist",
        severity: "info",
      });
    } else {
      newWatchlist.add(movieId);
      setSnackbar({
        open: true,
        message: "Added to watchlist",
        severity: "success",
      });
    }
    setWatchlist(newWatchlist);
    localStorage.setItem("watchlist", JSON.stringify([...newWatchlist]));
  };

  const toggleLike = (movieId) => {
    const newLiked = new Set(likedMovies);
    if (newLiked.has(movieId)) {
      newLiked.delete(movieId);
      setSnackbar({
        open: true,
        message: "Removed from liked movies",
        severity: "info",
      });
    } else {
      newLiked.add(movieId);
      setSnackbar({
        open: true,
        message: "Added to liked movies",
        severity: "success",
      });
    }
    setLikedMovies(newLiked);
    localStorage.setItem("likedMovies", JSON.stringify([...newLiked]));
  };

  const handleViewAll = () => {
    setMovies(mockMovies);
    setSelectedCategory("all");
    setSnackbar({
      open: true,
      message: `Showing all ${mockMovies.length} movies`,
      severity: "info",
    });
  };

  const handleBrowseAll = () => {
    navigate("/discover");
  };

  const handleFollowUser = (username) => {
    setSnackbar({
      open: true,
      message: `Now following ${username}`,
      severity: "success",
    });
  };

  const handleShareMovie = (movieTitle) => {
    if (navigator.share) {
      navigator.share({
        title: movieTitle,
        text: `Check out ${movieTitle} on our streaming platform!`,
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      setSnackbar({
        open: true,
        message: "Link copied to clipboard!",
        severity: "success",
      });
    }
  };

  const handleSnackbarClose = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getThemeStyles = () => {
    if (mode === "dark") {
      return {
        bgPrimary: "#0f172a",
        bgSecondary: "#1e293b",
        textPrimary: "#f1f5f9",
        textSecondary: "#94a3b8",
        borderColor: "rgba(255, 255, 255, 0.1)",
        cardBg: "rgba(30, 41, 59, 0.8)",
        accentColor: "#667eea",
        gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      };
    } else {
      return {
        bgPrimary: "#ffffff",
        bgSecondary: "#f8fafc",
        textPrimary: "#1e293b",
        textSecondary: "#64748b",
        borderColor: "#e2e8f0",
        cardBg: "#ffffff",
        accentColor: "#667eea",
        gradient: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
      };
    }
  };

  const themeStyles = getThemeStyles();

  if (loading) {
    return (
      <div
        className="stream-home-container"
        data-theme={mode}
        style={{
          backgroundColor: themeStyles.bgPrimary,
          color: themeStyles.textPrimary,
          minHeight: "100vh",
        }}
      >
        <div className="stream-loading">
          <div className="stream-spinner">
            <PlayArrow
              style={{ fontSize: 48, color: themeStyles.accentColor }}
            />
          </div>
          <Typography
            variant="h6"
            sx={{ mt: 3, color: themeStyles.accentColor }}
          >
            Loading your streaming experience...
          </Typography>
        </div>
      </div>
    );
  }

  return (
    <div
      className="stream-home-container"
      data-theme={mode}
      style={{
        backgroundColor: themeStyles.bgPrimary,
        color: themeStyles.textPrimary,
        minHeight: "100vh",
        transition: "background-color 0.3s ease, color 0.3s ease",
      }}
    >
      <div className="stream-hero">
        {currentTrailer && (
          <div className="stream-hero-video">
            <video
              ref={videoRef}
              src={currentTrailer}
              autoPlay
              muted
              loop
              className="stream-video-bg"
            />
            <div className="stream-video-overlay"></div>
          </div>
        )}

        <Container maxWidth="xl">
          <div className="stream-hero-content">
            <div className="stream-hero-info">
              {heroMovie && (
                <>
                  <Chip
                    label="NEW RELEASE"
                    color="error"
                    size="small"
                    className="stream-new-badge"
                  />
                  <Typography className="stream-hero-title">
                    {heroMovie.title}
                  </Typography>
                  <div className="stream-hero-meta">
                    <Chip
                      label={heroMovie.year}
                      size="small"
                      icon={<CalendarToday fontSize="small" />}
                      sx={{
                        backgroundColor:
                          mode === "dark"
                            ? "rgba(255, 255, 255, 0.1)"
                            : "rgba(0, 0, 0, 0.1)",
                        color: mode === "dark" ? "white" : "inherit",
                      }}
                    />
                    <Chip
                      label={heroMovie.duration}
                      size="small"
                      icon={<AccessTime fontSize="small" />}
                      sx={{
                        backgroundColor:
                          mode === "dark"
                            ? "rgba(255, 255, 255, 0.1)"
                            : "rgba(0, 0, 0, 0.1)",
                        color: mode === "dark" ? "white" : "inherit",
                      }}
                    />
                    <Chip
                      label={heroMovie.ageRating}
                      size="small"
                      sx={{
                        backgroundColor:
                          mode === "dark"
                            ? "rgba(255, 255, 255, 0.1)"
                            : "rgba(0, 0, 0, 0.1)",
                        color: mode === "dark" ? "white" : "inherit",
                      }}
                    />
                    <Chip
                      label={heroMovie.quality}
                      size="small"
                      sx={{
                        backgroundColor:
                          mode === "dark"
                            ? "rgba(255, 255, 255, 0.1)"
                            : "rgba(0, 0, 0, 0.1)",
                        color: mode === "dark" ? "white" : "inherit",
                      }}
                    />
                  </div>
                  <Typography className="stream-hero-description">
                    {heroMovie.description}
                  </Typography>
                  <div className="stream-hero-actions">
                    <Button
                      variant="contained"
                      size="large"
                      className="stream-play-button"
                      startIcon={<PlayArrow />}
                      onClick={() => handlePlayTrailer(heroMovie)}
                      sx={{
                        background: themeStyles.gradient,
                      }}
                    >
                      Watch Trailer
                    </Button>
                    <Button
                      variant="outlined"
                      size="large"
                      className="stream-info-button"
                      startIcon={<Info />}
                      onClick={() => navigate(`/movie/${heroMovie.id}`)}
                      sx={{
                        color: mode === "dark" ? "white" : "inherit",
                        borderColor:
                          mode === "dark"
                            ? "rgba(255, 255, 255, 0.3)"
                            : "rgba(0, 0, 0, 0.23)",
                      }}
                    >
                      More Info
                    </Button>
                    <IconButton
                      className="stream-hero-icon"
                      onClick={() => toggleWatchlist(heroMovie.id)}
                      color={
                        watchlist.has(heroMovie.id) ? "primary" : "default"
                      }
                      sx={{
                        color: mode === "dark" ? "white" : "inherit",
                      }}
                    >
                      {watchlist.has(heroMovie.id) ? (
                        <Bookmark />
                      ) : (
                        <BookmarkBorder />
                      )}
                    </IconButton>
                    <IconButton
                      className="stream-hero-icon"
                      onClick={() => toggleLike(heroMovie.id)}
                      color={
                        likedMovies.has(heroMovie.id) ? "error" : "default"
                      }
                      sx={{
                        color: mode === "dark" ? "white" : "inherit",
                      }}
                    >
                      {likedMovies.has(heroMovie.id) ? (
                        <Favorite />
                      ) : (
                        <FavoriteBorder />
                      )}
                    </IconButton>
                  </div>
                  <div className="stream-hero-cast">
                    <Typography variant="caption" className="stream-cast-label">
                      Starring:
                    </Typography>
                    {heroMovie.cast.slice(0, 3).map((actor, idx) => (
                      <Chip
                        key={idx}
                        label={actor}
                        size="small"
                        variant="outlined"
                        sx={{
                          color: mode === "dark" ? "white" : "inherit",
                          borderColor:
                            mode === "dark"
                              ? "rgba(255, 255, 255, 0.3)"
                              : "rgba(0, 0, 0, 0.23)",
                        }}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </Container>
      </div>

      {/* Quick Categories */}
      <div
        className="stream-categories"
        style={{
          backgroundColor:
            mode === "dark" ? "rgba(0, 0, 0, 0.8)" : "rgba(0, 0, 0, 0.8)",
        }}
      >
        <Container maxWidth="xl">
          <div className="stream-categories-scroll">
            {categories.map((category) => (
              <Button
                key={category.id}
                className={`stream-category-btn ${selectedCategory === category.id ? "active" : ""}`}
                startIcon={category.icon}
                onClick={() => handleCategorySelect(category.id)}
                sx={{
                  color:
                    mode === "dark"
                      ? "rgba(255, 255, 255, 0.7)"
                      : "rgba(255, 255, 255, 0.7)",
                  borderColor:
                    mode === "dark"
                      ? "rgba(255, 255, 255, 0.2)"
                      : "rgba(255, 255, 255, 0.2)",
                  "&:hover": {
                    backgroundColor:
                      mode === "dark"
                        ? "rgba(255, 255, 255, 0.1)"
                        : "rgba(255, 255, 255, 0.1)",
                  },
                }}
              >
                {category.name}
              </Button>
            ))}
          </div>
        </Container>
      </div>

      {/* Search Bar */}
      <div
        className="stream-search-section"
        style={{
          backgroundColor:
            mode === "dark"
              ? "rgba(255, 255, 255, 0.05)"
              : "rgba(0, 0, 0, 0.05)",
        }}
      >
        <Container maxWidth="md">
          <form onSubmit={handleSearch} className="stream-search-form">
            <TextField
              fullWidth
              placeholder="Search movies, TV shows, actors, directors..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: themeStyles.textSecondary }} />
                  </InputAdornment>
                ),
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      type="submit"
                      sx={{ color: themeStyles.textSecondary }}
                    >
                      <ArrowForward />
                    </IconButton>
                  </InputAdornment>
                ),
                sx: {
                  backgroundColor:
                    mode === "dark" ? "rgba(255, 255, 255, 0.1)" : "white",
                  color: themeStyles.textPrimary,
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor:
                      mode === "dark"
                        ? "rgba(255, 255, 255, 0.2)"
                        : "rgba(0, 0, 0, 0.23)",
                  },
                },
              }}
              className="stream-search-input"
            />
            <div className="stream-search-tags">
              <Chip
                label="Trending Now"
                onClick={() => setSearchQuery("Trending")}
                clickable
                sx={{
                  backgroundColor:
                    mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.1)",
                  color: mode === "dark" ? "white" : "inherit",
                }}
              />
              <Chip
                label="New Releases"
                onClick={() => setSearchQuery("New")}
                clickable
                sx={{
                  backgroundColor:
                    mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.1)",
                  color: mode === "dark" ? "white" : "inherit",
                }}
              />
              <Chip
                label="4K Movies"
                onClick={() => setSearchQuery("4K")}
                clickable
                sx={{
                  backgroundColor:
                    mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.1)",
                  color: mode === "dark" ? "white" : "inherit",
                }}
              />
              <Chip
                label="Award Winners"
                onClick={() => setSearchQuery("Award")}
                clickable
                sx={{
                  backgroundColor:
                    mode === "dark"
                      ? "rgba(255, 255, 255, 0.1)"
                      : "rgba(0, 0, 0, 0.1)",
                  color: mode === "dark" ? "white" : "inherit",
                }}
              />
            </div>
          </form>
        </Container>
      </div>

      {/* Now Playing Section - Shows filtered movies based on category */}
      <div
        className="stream-section"
        style={{ backgroundColor: themeStyles.bgPrimary }}
      >
        <Container maxWidth="xl">
          <div className="stream-section-header">
            <div className="stream-section-title">
              <PlayArrow
                className="stream-section-icon"
                style={{ color: themeStyles.accentColor }}
              />
              <Typography
                variant="h4"
                className="stream-section-heading"
                sx={{ color: themeStyles.textPrimary }}
              >
                {selectedCategory === "all"
                  ? "Now Playing"
                  : selectedCategory.charAt(0).toUpperCase() +
                    selectedCategory.slice(1)}
                <span
                  className="stream-section-sub"
                  style={{ color: themeStyles.textSecondary }}
                >
                  {selectedCategory === "all"
                    ? "Recently Added"
                    : `Filtered by ${selectedCategory}`}
                </span>
              </Typography>
            </div>
            <Button
              endIcon={<NavigateNext />}
              className="stream-view-all"
              onClick={handleViewAll}
              sx={{ color: themeStyles.accentColor }}
            >
              View All
            </Button>
          </div>

          {movies.length === 0 ? (
            <div className="stream-no-results">
              <Typography
                variant="h6"
                sx={{ color: themeStyles.textSecondary }}
              >
                No movies found for the selected category. Try another category.
              </Typography>
            </div>
          ) : (
            <div className="stream-movies-grid">
              {movies.map((movie) => (
                <div
                  key={movie.id}
                  className="stream-movie-card"
                  style={{
                    backgroundColor: themeStyles.cardBg,
                    boxShadow:
                      mode === "dark"
                        ? "0 5px 15px rgba(0, 0, 0, 0.3)"
                        : "0 5px 15px rgba(0, 0, 0, 0.1)",
                  }}
                >
                  <div className="stream-movie-poster">
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      loading="lazy"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src =
                          "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=300&h=450&fit=crop";
                      }}
                    />
                    <div className="stream-movie-overlay">
                      <Button
                        variant="contained"
                        className="stream-play-overlay"
                        startIcon={<PlayArrow />}
                        onClick={() => handlePlayTrailer(movie)}
                        sx={{ background: themeStyles.gradient }}
                      >
                        Play Trailer
                      </Button>
                      <div className="stream-movie-quick-actions">
                        <IconButton
                          onClick={() => toggleWatchlist(movie.id)}
                          sx={{
                            color: mode === "dark" ? "white" : "inherit",
                            backgroundColor:
                              mode === "dark"
                                ? "rgba(255, 255, 255, 0.1)"
                                : "rgba(0, 0, 0, 0.1)",
                          }}
                        >
                          {watchlist.has(movie.id) ? <Bookmark /> : <Add />}
                        </IconButton>
                        <IconButton
                          onClick={() => toggleLike(movie.id)}
                          sx={{
                            color: mode === "dark" ? "white" : "inherit",
                            backgroundColor:
                              mode === "dark"
                                ? "rgba(255, 255, 255, 0.1)"
                                : "rgba(0, 0, 0, 0.1)",
                          }}
                        >
                          {likedMovies.has(movie.id) ? (
                            <Favorite color="error" />
                          ) : (
                            <ThumbUp />
                          )}
                        </IconButton>
                        <IconButton
                          onClick={() => handleShareMovie(movie.title)}
                          sx={{
                            color: mode === "dark" ? "white" : "inherit",
                            backgroundColor:
                              mode === "dark"
                                ? "rgba(255, 255, 255, 0.1)"
                                : "rgba(0, 0, 0, 0.1)",
                          }}
                        >
                          <Share />
                        </IconButton>
                      </div>
                    </div>
                    {movie.isNew && <div className="stream-new-label">NEW</div>}
                  </div>
                  <div className="stream-movie-info">
                    <Typography
                      className="stream-movie-title"
                      sx={{ color: themeStyles.textPrimary }}
                    >
                      {movie.title}
                    </Typography>
                    <div
                      className="stream-movie-meta"
                      style={{ color: themeStyles.textSecondary }}
                    >
                      <Rating
                        value={movie.rating / 2}
                        precision={0.5}
                        readOnly
                        size="small"
                      />
                      <span>{movie.year}</span>
                      <span>{movie.duration}</span>
                    </div>
                    <div className="stream-movie-genres">
                      {movie.genre.map((g, idx) => (
                        <Chip
                          key={idx}
                          label={g}
                          size="small"
                          sx={{
                            backgroundColor:
                              mode === "dark"
                                ? "rgba(255, 255, 255, 0.1)"
                                : "#f0f2f5",
                            color: mode === "dark" ? "white" : "inherit",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Container>
      </div>

      {/* Coming Soon Section */}
      <div
        className="stream-section stream-section-dark"
        style={{ backgroundColor: mode === "dark" ? "#1e293b" : "#f8f9fa" }}
      >
        <Container maxWidth="xl">
          <div className="stream-section-header">
            <div className="stream-section-title">
              <FiberNew
                className="stream-section-icon"
                style={{ color: themeStyles.accentColor }}
              />
              <Typography
                variant="h4"
                className="stream-section-heading"
                sx={{ color: themeStyles.textPrimary }}
              >
                Coming Soon
                <span
                  className="stream-section-sub"
                  style={{ color: themeStyles.textSecondary }}
                >
                  Pre-order available
                </span>
              </Typography>
            </div>
          </div>

          <div className="stream-coming-soon">
            {comingSoon.map((movie) => (
              <div
                key={movie.id}
                className="stream-coming-card"
                style={{
                  backgroundColor: mode === "dark" ? "#2d3748" : "white",
                  boxShadow:
                    mode === "dark"
                      ? "0 3px 10px rgba(0, 0, 0, 0.3)"
                      : "0 3px 10px rgba(0, 0, 0, 0.1)",
                }}
              >
                <img
                  src={movie.poster}
                  alt={movie.title}
                  loading="lazy"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=300&h=450&fit=crop";
                  }}
                />
                <div className="stream-coming-info">
                  <Typography
                    className="stream-coming-title"
                    sx={{ color: themeStyles.textPrimary }}
                  >
                    {movie.title}
                  </Typography>
                  <Typography
                    className="stream-coming-date"
                    style={{ color: themeStyles.textSecondary }}
                  >
                    Available: Next Week
                  </Typography>
                  <Button
                    variant="outlined"
                    size="small"
                    className="stream-notify-btn"
                    startIcon={
                      notifications[movie.id] ? (
                        <NotificationsActive />
                      ) : (
                        <Notifications />
                      )
                    }
                    onClick={() => handleNotifyMe(movie.id)}
                    color={notifications[movie.id] ? "success" : "primary"}
                    sx={{
                      color: themeStyles.accentColor,
                      borderColor: themeStyles.accentColor,
                    }}
                  >
                    {notifications[movie.id] ? "Notified" : "Notify Me"}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </div>

      {/* Top Rated Section */}
      <div
        className="stream-section"
        style={{ backgroundColor: themeStyles.bgPrimary }}
      >
        <Container maxWidth="xl">
          <div className="stream-section-header">
            <div className="stream-section-title">
              <Stars
                className="stream-section-icon"
                style={{ color: themeStyles.accentColor }}
              />
              <Typography
                variant="h4"
                className="stream-section-heading"
                sx={{ color: themeStyles.textPrimary }}
              >
                Top Rated
                <span
                  className="stream-section-sub"
                  style={{ color: themeStyles.textSecondary }}
                >
                  Critics Choice
                </span>
              </Typography>
            </div>
          </div>

          <div className="stream-top-rated">
            {topRated.map((movie, index) => (
              <div
                key={movie.id}
                className="stream-top-card"
                style={{
                  backgroundColor: mode === "dark" ? "#2d3748" : "white",
                  boxShadow:
                    mode === "dark"
                      ? "0 3px 10px rgba(0, 0, 0, 0.3)"
                      : "0 3px 10px rgba(0, 0, 0, 0.1)",
                }}
              >
                <div
                  className="stream-top-rank"
                  style={{ color: themeStyles.accentColor }}
                >
                  #{index + 1}
                </div>
                <img
                  src={movie.poster}
                  alt={movie.title}
                  loading="lazy"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src =
                      "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=300&h=450&fit=crop";
                  }}
                />
                <div className="stream-top-info">
                  <Typography
                    className="stream-top-title"
                    sx={{ color: themeStyles.textPrimary }}
                  >
                    {movie.title}
                  </Typography>
                  <div
                    className="stream-top-rating"
                    style={{ color: "#ff9500" }}
                  >
                    <Star fontSize="small" />
                    <span>{movie.rating}/10</span>
                  </div>
                  <Button
                    variant="contained"
                    size="small"
                    className="stream-watch-btn"
                    onClick={() => handlePlayTrailer(movie)}
                    startIcon={<PlayArrow />}
                    sx={{ background: themeStyles.gradient }}
                  >
                    Watch Trailer
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Container>
      </div>

      {/* Genres Section */}
      <div
        className="stream-section"
        style={{ backgroundColor: themeStyles.bgPrimary }}
      >
        <Container maxWidth="xl">
          <div className="stream-section-header">
            <div className="stream-section-title">
              <MovieFilter
                className="stream-section-icon"
                style={{ color: themeStyles.accentColor }}
              />
              <Typography
                variant="h4"
                className="stream-section-heading"
                sx={{ color: themeStyles.textPrimary }}
              >
                Browse by Genre
                <span
                  className="stream-section-sub"
                  style={{ color: themeStyles.textSecondary }}
                >
                  Find your favorite category
                </span>
              </Typography>
            </div>
          </div>

          <div className="stream-genres-grid">
            {popularGenres.map((genre, index) => (
              <div
                key={genre}
                className="stream-genre-card"
                style={{
                  backgroundColor: mode === "dark" ? "#2d3748" : "white",
                  boxShadow:
                    mode === "dark"
                      ? "0 5px 15px rgba(0, 0, 0, 0.3)"
                      : "0 5px 15px rgba(0, 0, 0, 0.1)",
                }}
              >
                <div
                  className="stream-genre-icon"
                  style={{ color: themeStyles.accentColor }}
                >
                  {index === 0 && <LocalFireDepartment />}
                  {index === 1 && <TheaterComedy />}
                  {index === 2 && <EmojiEvents />}
                  {index === 3 && <Science />}
                  {index === 4 && <FavoriteBorder />}
                  {index === 5 && <Whatshot />}
                  {index === 6 && <History />}
                  {index === 7 && <FamilyRestroom />}
                </div>
                <Typography
                  className="stream-genre-name"
                  sx={{ color: themeStyles.textPrimary }}
                >
                  {genre}
                </Typography>
                <Typography
                  className="stream-genre-count"
                  style={{ color: themeStyles.textSecondary }}
                >
                  {mockMovies.filter((m) => m.genre.includes(genre)).length}{" "}
                  movies
                </Typography>
                <Button
                  variant="outlined"
                  size="small"
                  className="stream-genre-btn"
                  onClick={() => {
                    const categoryId = genre.toLowerCase().replace(/\s+/g, "-");
                    setSelectedCategory(categoryId);
                    handleCategorySelect(categoryId);
                  }}
                  sx={{
                    color: themeStyles.accentColor,
                    borderColor: themeStyles.accentColor,
                  }}
                >
                  Browse
                </Button>
              </div>
            ))}
          </div>
        </Container>
      </div>

      {/* User Activity */}
      <div
        className="stream-activity"
        style={{ backgroundColor: mode === "dark" ? "#1e293b" : "#f8f9fa" }}
      >
        <Container maxWidth="xl">
          <div className="stream-section-header">
            <div className="stream-section-title">
              <Group
                className="stream-section-icon"
                style={{ color: themeStyles.accentColor }}
              />
              <Typography
                variant="h4"
                className="stream-section-heading"
                sx={{ color: themeStyles.textPrimary }}
              >
                Community Activity
                <span
                  className="stream-section-sub"
                  style={{ color: themeStyles.textSecondary }}
                >
                  What others are watching
                </span>
              </Typography>
            </div>
          </div>

          <div className="stream-activity-list">
            {userActivity.map((activity, index) => (
              <div
                key={index}
                className="stream-activity-item"
                style={{
                  backgroundColor: mode === "dark" ? "#2d3748" : "white",
                  boxShadow:
                    mode === "dark"
                      ? "0 3px 10px rgba(0, 0, 0, 0.3)"
                      : "0 3px 10px rgba(0, 0, 0, 0.1)",
                }}
              >
                <Avatar
                  className="stream-activity-avatar"
                  sx={{ bgcolor: themeStyles.accentColor }}
                >
                  {activity.user.charAt(0)}
                </Avatar>
                <div className="stream-activity-content">
                  <Typography
                    className="stream-activity-text"
                    sx={{ color: themeStyles.textPrimary }}
                  >
                    <strong>{activity.user}</strong> {activity.action}{" "}
                    <strong>{activity.movie}</strong>
                  </Typography>
                  <Typography
                    className="stream-activity-time"
                    style={{ color: themeStyles.textSecondary }}
                  >
                    {activity.time}
                  </Typography>
                </div>
                <Button
                  size="small"
                  className="stream-activity-follow"
                  startIcon={<Person />}
                  onClick={() => handleFollowUser(activity.user)}
                  sx={{
                    color: themeStyles.accentColor,
                    borderColor: themeStyles.accentColor,
                  }}
                >
                  Follow
                </Button>
              </div>
            ))}
          </div>
        </Container>
      </div>

      {/* Footer CTA */}
      <div
        className="stream-footer-cta"
        style={{ backgroundColor: mode === "dark" ? "#0f172a" : "#1a1a1a" }}
      >
        <Container maxWidth="xl">
          <div className="stream-footer-content">
            <Typography
              variant="h2"
              className="stream-footer-title"
              sx={{ color: "white" }}
            >
              Ready to Watch?
            </Typography>
            <Typography
              className="stream-footer-subtitle"
              sx={{ color: "rgba(255, 255, 255, 0.8)" }}
            >
              Browse thousands of movies and start streaming instantly
            </Typography>
            <div className="stream-footer-buttons">
              <Button
                variant="contained"
                size="large"
                className="stream-footer-btn"
                startIcon={<PlayArrow />}
                onClick={handleBrowseAll}
                sx={{ background: themeStyles.gradient }}
              >
                Browse All Movies
              </Button>
            </div>
            <div className="stream-footer-features">
              <div
                className="stream-footer-feature"
                style={{ color: "rgba(255, 255, 255, 0.7)" }}
              >
                <Shield fontSize="small" />
                <span>No subscription required</span>
              </div>
              <div
                className="stream-footer-feature"
                style={{ color: "rgba(255, 255, 255, 0.7)" }}
              >
                <Speed fontSize="small" />
                <span>Instant streaming</span>
              </div>
              <div
                className="stream-footer-feature"
                style={{ color: "rgba(255, 255, 255, 0.7)" }}
              >
                <Queue fontSize="small" />
                <span>Unlimited watching</span>
              </div>
            </div>
          </div>
        </Container>
      </div>

      {/* Trailer Dialog */}
      <Dialog
        open={trailerDialogOpen}
        onClose={handleCloseTrailer}
        maxWidth="xl"
        fullWidth
        className="stream-trailer-dialog"
        PaperProps={{
          sx: {
            backgroundColor:
              mode === "dark" ? "rgba(0, 0, 0, 0.95)" : "rgba(0, 0, 0, 0.95)",
          },
        }}
      >
        <DialogContent className="stream-trailer-content">
          <IconButton
            className="stream-trailer-close"
            onClick={handleCloseTrailer}
            sx={{ color: "white" }}
          >
            <Close />
          </IconButton>
          {currentTrailer && (
            <div className="stream-trailer-video-container">
              <video
                ref={trailerVideoRef}
                src={currentTrailer}
                controls
                autoPlay
                className="stream-trailer-video"
              />
              <div className="stream-video-controls">
                <IconButton onClick={toggleMute} sx={{ color: "white" }}>
                  {isMuted ? <VolumeOff /> : <VolumeDown />}
                </IconButton>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="stream-volume-slider"
                />
                <IconButton sx={{ color: "white" }}>
                  <Fullscreen />
                </IconButton>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Snackbar for notifications */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={3000}
        onClose={handleSnackbarClose}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <Alert
          onClose={handleSnackbarClose}
          severity={snackbar.severity}
          sx={{
            width: "100%",
            backgroundColor: mode === "dark" ? "#2d3748" : undefined,
            color: mode === "dark" ? "white" : undefined,
          }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default Home;
