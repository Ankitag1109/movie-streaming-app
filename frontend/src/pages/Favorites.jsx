import React, { useContext, useState, useEffect } from "react";
import {
  Container,
  Grid,
  Typography,
  Box,
  Card,
  CardContent,
  IconButton,
  Button,
  Chip,
  Rating,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Paper,
  Slide,
  Fade,
  Tooltip,
} from "@mui/material";
import {
  Favorite as FavoriteIcon,
  FavoriteBorder,
  PlayArrow,
  Visibility,
  Share,
  Bookmark,
  Close,
  Star,
  AccessTime,
  Theaters as MovieIcon,
  Delete,
  History,
  TrendingUp,
} from "@mui/icons-material";
import { AuthContext } from "../context/AuthContext";
import "./Favorites.css";

const TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p";

const Favorites = () => {
  const { user } = useContext(AuthContext);
  const [favorites, setFavorites] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [movieDialogOpen, setMovieDialogOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [filteredFavorites, setFilteredFavorites] = useState([]);
  const [sortBy, setSortBy] = useState("addedDate");
  const [sortOrder, setSortOrder] = useState("desc");

  const getPosterUrl = (path, size = "w500") => {
    if (!path || path === "N/A") return null;
    return `${TMDB_IMAGE_BASE}/${size}${path}`;
  };

  const getRandomGradientPlaceholder = () => {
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

  useEffect(() => {
    const loadFavorites = () => {
      setLoading(true);
      try {
        const allFavorites = [];

        for (let i = 0; i < localStorage.length; i++) {
          const key = localStorage.key(i);
          if (key.startsWith("liked_")) {
            const movieId = key.replace("liked_", "");
            const movieData = localStorage.getItem(`movie_${movieId}`);

            if (movieData) {
              try {
                const movie = JSON.parse(movieData);
                if (movie) {
                  const likedDate = localStorage.getItem(
                    `liked_date_${movieId}`,
                  );
                  allFavorites.push({
                    ...movie,
                    likedDate: likedDate || new Date().toISOString(),
                    id: movieId,
                  });
                }
              } catch (e) {
                console.error("Error parsing movie data:", e);
              }
            }
          }
        }

        if (allFavorites.length === 0) {
          const cachedMovies = JSON.parse(
            localStorage.getItem("cachedMovies") || "[]",
          );
          const likedMovies = cachedMovies.filter(
            (movie) => localStorage.getItem(`liked_${movie.id}`) === "true",
          );

          likedMovies.forEach((movie) => {
            const likedDate =
              localStorage.getItem(`liked_date_${movie.id}`) ||
              new Date().toISOString();
            allFavorites.push({
              ...movie,
              likedDate,
            });
          });
        }

        allFavorites.sort(
          (a, b) => new Date(b.likedDate) - new Date(a.likedDate),
        );

        setFavorites(allFavorites);
        setFilteredFavorites(allFavorites);
      } catch (error) {
        console.error("Error loading favorites:", error);
      } finally {
        setLoading(false);
      }
    };

    loadFavorites();

    const handleStorageChange = () => {
      loadFavorites();
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  useEffect(() => {
    let sorted = [...favorites];

    switch (sortBy) {
      case "rating":
        sorted.sort((a, b) =>
          sortOrder === "desc"
            ? parseFloat(b.rating) - parseFloat(a.rating)
            : parseFloat(a.rating) - parseFloat(b.rating),
        );
        break;
      case "title":
        sorted.sort((a, b) =>
          sortOrder === "desc"
            ? b.title.localeCompare(a.title)
            : a.title.localeCompare(b.title),
        );
        break;
      case "year":
        sorted.sort((a, b) =>
          sortOrder === "desc" ? b.year - a.year : a.year - b.year,
        );
        break;
      case "addedDate":
      default:
        sorted.sort((a, b) =>
          sortOrder === "desc"
            ? new Date(b.likedDate) - new Date(a.likedDate)
            : new Date(a.likedDate) - new Date(b.likedDate),
        );
        break;
    }

    setFilteredFavorites(sorted);
  }, [favorites, sortBy, sortOrder]);

  const handleViewMovie = (movie) => {
    setSelectedMovie(movie);
    setMovieDialogOpen(true);
  };

  const handleRemoveFavorite = (movieId) => {
    localStorage.removeItem(`liked_${movieId}`);
    localStorage.removeItem(`liked_date_${movieId}`);

    setFavorites((prev) => prev.filter((movie) => movie.id !== movieId));

    window.dispatchEvent(new Event("storage"));
    if (selectedMovie) {
      alert(`Removed "${selectedMovie.title}" from favorites`);
    }
  };

  const handleShareMovie = (movie) => {
    const shareData = {
      title: `${movie.title} (${movie.year})`,
      text: `My favorite movie: "${movie.title}" - Rating: ${movie.rating}/10`,
      url: `https://www.themoviedb.org/movie/${movie.id}`,
    };

    if (navigator.share) {
      navigator.share(shareData).catch(console.error);
    } else {
      navigator.clipboard.writeText(
        `Check out "${movie.title}" (${movie.year})\nRating: ${movie.rating}/10\n\nhttps://www.themoviedb.org/movie/${movie.id}`,
      );
      alert("Link copied to clipboard!");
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

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const favoritesStats = {
    total: favorites.length,
    avgRating:
      favorites.length > 0
        ? (
            favorites.reduce(
              (sum, movie) => sum + parseFloat(movie.rating || 0),
              0,
            ) / favorites.length
          ).toFixed(1)
        : "0.0",
    newest: favorites.length > 0 ? formatDate(favorites[0]?.likedDate) : "N/A",
    oldest:
      favorites.length > 0
        ? formatDate(favorites[favorites.length - 1]?.likedDate)
        : "N/A",
  };

  if (loading) {
    return (
      <Container maxWidth="xl" className="neu-main-content">
        <Box className="neu-loading-container">
          <Typography variant="h5">Loading your favorites...</Typography>
        </Box>
      </Container>
    );
  }

  return (
    <div className="dashboard-container favorites-page">
      {" "}
      {/* Animated Background Elements */}
      <div className="animated-bg-elements">
        <div className="bg-circle circle-1"></div>
        <div className="bg-circle circle-2"></div>
        <div className="bg-circle circle-3"></div>
      </div>
      <Container maxWidth="xl" className="neu-main-content">
        {/* Favorites Header */}
        <Fade in={true} timeout={800}>
          <Paper className="neu-favorites-header" elevation={0}>
            <Box className="favorites-header-content">
              <Box>
                <Typography variant="h4" className="favorites-title">
                  <FavoriteIcon className="title-icon" />
                  My Favorite Movies
                </Typography>
                <Typography className="favorites-subtitle">
                  {user?.name || user?.email || "Movie Lover"}'s personal
                  collection of liked movies
                </Typography>
              </Box>
              <Chip
                icon={<FavoriteIcon />}
                label={`${favorites.length} Favorites`}
                className="premium-chip"
                style={{
                  background:
                    "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                }}
              />
            </Box>
          </Paper>
        </Fade>

        {/* Favorites Stats */}
        {favorites.length > 0 && (
          <Fade in={true} timeout={800}>
            <Grid
              container
              spacing={3}
              className="neu-stats-grid"
              sx={{ mb: 4 }}
            >
              <Grid item xs={12} sm={6} lg={3}>
                <Card className="neu-stat-card">
                  <CardContent>
                    <Box
                      className="neu-stat-icon-container"
                      style={{
                        background:
                          "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
                      }}
                    >
                      <FavoriteIcon />
                    </Box>
                    <Typography className="neu-stat-value">
                      {favoritesStats.total}
                    </Typography>
                    <Typography className="neu-stat-label">
                      Total Favorites
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} lg={3}>
                <Card className="neu-stat-card">
                  <CardContent>
                    <Box
                      className="neu-stat-icon-container"
                      style={{
                        background:
                          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      }}
                    >
                      <Star />
                    </Box>
                    <Typography className="neu-stat-value">
                      {favoritesStats.avgRating}
                    </Typography>
                    <Typography className="neu-stat-label">
                      Avg Rating
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} lg={3}>
                <Card className="neu-stat-card">
                  <CardContent>
                    <Box
                      className="neu-stat-icon-container"
                      style={{
                        background:
                          "linear-gradient(135deg, #38a169 0%, #68d391 100%)",
                      }}
                    >
                      <TrendingUp />
                    </Box>
                    <Typography className="neu-stat-value">
                      {favoritesStats.newest}
                    </Typography>
                    <Typography className="neu-stat-label">
                      Newest Favorite
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={12} sm={6} lg={3}>
                <Card className="neu-stat-card">
                  <CardContent>
                    <Box
                      className="neu-stat-icon-container"
                      style={{
                        background:
                          "linear-gradient(135deg, #ed8936 0%, #f6ad55 100%)",
                      }}
                    >
                      <History />
                    </Box>
                    <Typography className="neu-stat-value">
                      {favoritesStats.oldest}
                    </Typography>
                    <Typography className="neu-stat-label">
                      Oldest Favorite
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>
          </Fade>
        )}

        {/* Sort Controls */}
        {favorites.length > 0 && (
          <Fade in={true} timeout={800}>
            <Paper className="neu-filters-container" sx={{ mb: 3 }}>
              <Box className="filters-header">
                <Typography variant="h6" className="filters-title">
                  Sort Favorites
                </Typography>
              </Box>
              <Box className="sort-controls-row">
                <Button
                  variant={sortBy === "addedDate" ? "contained" : "outlined"}
                  size="small"
                  onClick={() => handleSortChange("addedDate")}
                  startIcon={<History />}
                  className={sortBy === "addedDate" ? "active-sort-btn" : ""}
                >
                  Recently Added{" "}
                  {sortBy === "addedDate" && (sortOrder === "desc" ? "↓" : "↑")}
                </Button>
                <Button
                  variant={sortBy === "rating" ? "contained" : "outlined"}
                  size="small"
                  onClick={() => handleSortChange("rating")}
                  startIcon={<Star />}
                  className={sortBy === "rating" ? "active-sort-btn" : ""}
                >
                  Rating{" "}
                  {sortBy === "rating" && (sortOrder === "desc" ? "↓" : "↑")}
                </Button>
                <Button
                  variant={sortBy === "title" ? "contained" : "outlined"}
                  size="small"
                  onClick={() => handleSortChange("title")}
                  startIcon={<MovieIcon />}
                  className={sortBy === "title" ? "active-sort-btn" : ""}
                >
                  Title{" "}
                  {sortBy === "title" && (sortOrder === "desc" ? "↓" : "↑")}
                </Button>
                <Button
                  variant={sortBy === "year" ? "contained" : "outlined"}
                  size="small"
                  onClick={() => handleSortChange("year")}
                  startIcon={<AccessTime />}
                  className={sortBy === "year" ? "active-sort-btn" : ""}
                >
                  Year {sortBy === "year" && (sortOrder === "desc" ? "↓" : "↑")}
                </Button>
              </Box>
            </Paper>
          </Fade>
        )}

        {/* Favorites Grid */}
        {favorites.length === 0 ? (
          <Fade in={true} timeout={800}>
            <Paper className="neu-no-results-container">
              <Box className="no-results-content">
                <FavoriteBorder className="no-results-icon" />
                <Typography variant="h5" className="no-results-title">
                  No favorites yet
                </Typography>
                <Typography className="no-results-subtitle">
                  Start liking movies to build your collection!
                </Typography>
                <Button
                  variant="contained"
                  href="/dashboard"
                  startIcon={<FavoriteIcon />}
                  sx={{ mt: 2 }}
                >
                  Browse Movies
                </Button>
              </Box>
            </Paper>
          </Fade>
        ) : (
          <Fade in={true} timeout={800}>
            <Grid container spacing={3} className="neu-movies-grid">
              {filteredFavorites.map((movie, index) => {
                const posterUrl = getPosterUrl(movie.poster);
                const addedDate = formatDate(movie.likedDate);

                return (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={movie.id}>
                    <Card className="neu-movie-card favorite-card">
                      {/* Favorite Badge */}
                      <Chip
                        label="FAVORITE"
                        className="favorite-badge"
                        icon={<FavoriteIcon fontSize="small" />}
                      />

                      {/* Thumbnail */}
                      <Box className="movie-thumbnail">
                        {posterUrl ? (
                          <img
                            src={posterUrl}
                            alt={movie.title}
                            className="thumbnail-image"
                            onError={(e) => {
                              e.target.style.display = "none";
                              const fallbackDiv = document.createElement("div");
                              fallbackDiv.className = "thumbnail-fallback";
                              fallbackDiv.style.background =
                                movie.color || getRandomGradientPlaceholder();
                              fallbackDiv.innerHTML = `<span>${movie.title.substring(0, 20)}</span>`;
                              e.target.parentNode.appendChild(fallbackDiv);
                            }}
                          />
                        ) : (
                          <div
                            className="thumbnail-fallback"
                            style={{
                              background:
                                movie.color || getRandomGradientPlaceholder(),
                            }}
                          >
                            <span>{movie.title.substring(0, 20)}</span>
                          </div>
                        )}

                        {/* Overlay Actions */}
                        <Box className="thumbnail-overlay">
                          <Box className="thumbnail-quick-actions">
                            <Tooltip title="View Details">
                              <IconButton
                                size="small"
                                className="thumbnail-action-btn"
                                onClick={() => handleViewMovie(movie)}
                              >
                                <Visibility fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Remove from Favorites">
                              <IconButton
                                size="small"
                                className="thumbnail-action-btn remove-btn"
                                onClick={() => handleRemoveFavorite(movie.id)}
                              >
                                <Delete fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Share">
                              <IconButton
                                size="small"
                                className="thumbnail-action-btn"
                                onClick={() => handleShareMovie(movie)}
                              >
                                <Share fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </Box>

                        {/* Added Date Badge */}
                        <Chip
                          label={`Added ${addedDate}`}
                          className="added-date-badge"
                          size="small"
                        />
                      </Box>

                      {/* Card Content */}
                      <CardContent className="movie-card-content">
                        <Typography className="movie-title" gutterBottom>
                          {movie.title}
                        </Typography>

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
                        </Box>

                        <Box className="movie-genres-tags">
                          {movie.genre?.slice(0, 2).map((genre, idx) => (
                            <Chip
                              key={idx}
                              label={genre}
                              size="small"
                              className="genre-tag"
                            />
                          ))}
                        </Box>

                        <Box className="movie-meta-info">
                          <Box className="meta-item">
                            <AccessTime
                              fontSize="small"
                              className="meta-icon"
                            />
                            <Typography variant="caption">
                              {movie.year}
                            </Typography>
                          </Box>
                          <Box className="meta-item">
                            <MovieIcon fontSize="small" className="meta-icon" />
                            <Typography variant="caption">
                              {movie.duration || "N/A"}
                            </Typography>
                          </Box>
                        </Box>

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
                            startIcon={<FavoriteIcon />}
                            onClick={() => handleRemoveFavorite(movie.id)}
                            className="remove-favorite-btn"
                          >
                            Remove
                          </Button>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          </Fade>
        )}

        {/* Movie Details Dialog */}
        <Dialog
          open={movieDialogOpen}
          onClose={() => setMovieDialogOpen(false)}
          maxWidth="md"
          fullWidth
          TransitionComponent={Slide}
          className="movie-details-dialog"
        >
          {selectedMovie && (
            <>
              <DialogTitle className="movie-dialog-title">
                <Box className="dialog-title-content">
                  <Typography variant="h4" className="dialog-movie-title">
                    <FavoriteIcon className="title-icon" />
                    {selectedMovie.title}
                  </Typography>
                  <Typography className="dialog-movie-subtitle">
                    {selectedMovie.year} • Your Favorite Movie
                  </Typography>
                </Box>
              </DialogTitle>
              <DialogContent>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={4}>
                    <Box className="dialog-poster-container">
                      <div
                        className="dialog-poster"
                        style={{
                          backgroundImage: getPosterUrl(selectedMovie.poster)
                            ? `url(${getPosterUrl(selectedMovie.poster)})`
                            : selectedMovie.color ||
                              getRandomGradientPlaceholder(),
                        }}
                      >
                        {!getPosterUrl(selectedMovie.poster) && (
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
                      <Box className="dialog-movie-stats">
                        <Box className="dialog-rating-box">
                          <Typography variant="h2">
                            {selectedMovie.rating}
                          </Typography>
                          <Typography variant="caption">/10</Typography>
                        </Box>
                        <Typography variant="body2">
                          Added on {formatDate(selectedMovie.likedDate)}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={8}>
                    <Box className="movie-details">
                      <Box className="detail-section">
                        <Typography variant="h6" gutterBottom>
                          Overview
                        </Typography>
                        <Typography variant="body1" paragraph>
                          {selectedMovie.description ||
                            "No description available."}
                        </Typography>
                      </Box>

                      <Box className="detail-section">
                        <Typography variant="h6" gutterBottom>
                          Movie Details
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={6}>
                            <Typography variant="body2" color="textSecondary">
                              Director
                            </Typography>
                            <Typography>
                              {selectedMovie.director || "Unknown"}
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2" color="textSecondary">
                              Release Year
                            </Typography>
                            <Typography>{selectedMovie.year}</Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2" color="textSecondary">
                              Duration
                            </Typography>
                            <Typography>
                              {selectedMovie.duration || "N/A"}
                            </Typography>
                          </Grid>
                          <Grid item xs={6}>
                            <Typography variant="body2" color="textSecondary">
                              Added to Favorites
                            </Typography>
                            <Typography>
                              {formatDate(selectedMovie.likedDate)}
                            </Typography>
                          </Grid>
                        </Grid>
                      </Box>

                      {selectedMovie.genre && (
                        <Box className="detail-section">
                          <Typography variant="h6" gutterBottom>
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
                    </Box>
                  </Grid>
                </Grid>
              </DialogContent>
              <DialogActions className="dialog-actions">
                <Button onClick={() => setMovieDialogOpen(false)}>Close</Button>
                <Button
                  variant="outlined"
                  startIcon={<Share />}
                  onClick={() => handleShareMovie(selectedMovie)}
                >
                  Share
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<Delete />}
                  onClick={() => {
                    handleRemoveFavorite(selectedMovie.id);
                    setMovieDialogOpen(false);
                  }}
                >
                  Remove from Favorites
                </Button>
              </DialogActions>
            </>
          )}
        </Dialog>
      </Container>
    </div>
  );
};

export default Favorites;
