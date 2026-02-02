import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  Container,
  Grid,
  Typography,
  Box,
  Chip,
  Rating,
  Button,
  CircularProgress,
  Alert,
  Paper,
  Divider,
  IconButton,
} from "@mui/material";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import FavoriteIcon from "@mui/icons-material/Favorite";
import BookmarkIcon from "@mui/icons-material/Bookmark";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import movieService from "../services/movieService";

const MovieDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [liked, setLiked] = useState(false);
  const [bookmarked, setBookmarked] = useState(false);

  useEffect(() => {
    fetchMovieDetails();
  }, [id]);

  const fetchMovieDetails = async () => {
    try {
      setLoading(true);
      const data = await movieService.getMovieDetails(id);
      setMovie(data);
      setError(null);
    } catch (err) {
      setError("Failed to fetch movie details. Please try again later.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    navigate(-1);
  };

  const handleLike = () => {
    setLiked(!liked);
  };

  const handleBookmark = () => {
    setBookmarked(!bookmarked);
  };

  const handleWatchTrailer = () => {
    if (movie && movie.title) {
      const searchQuery = encodeURIComponent(`${movie.title} official trailer`);
      window.open(
        `https://www.youtube.com/results?search_query=${searchQuery}`,
        "_blank",
      );
    }
  };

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
        <CircularProgress />
      </Container>
    );
  }

  if (error) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="error">{error}</Alert>
        <Button
          onClick={handleBack}
          startIcon={<ArrowBackIcon />}
          sx={{ mt: 2 }}
        >
          Go Back
        </Button>
      </Container>
    );
  }

  if (!movie) {
    return (
      <Container sx={{ mt: 4 }}>
        <Alert severity="warning">Movie not found</Alert>
        <Button
          onClick={handleBack}
          startIcon={<ArrowBackIcon />}
          sx={{ mt: 2 }}
        >
          Go Back
        </Button>
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      {/* Back Button */}
      <Button startIcon={<ArrowBackIcon />} onClick={handleBack} sx={{ mb: 3 }}>
        Back to Movies
      </Button>

      <Paper elevation={0} sx={{ p: 4, borderRadius: 3 }}>
        <Grid container spacing={4}>
          {/* Poster Column */}
          <Grid item xs={12} md={4}>
            <Box sx={{ position: "relative" }}>
              <Box
                component="img"
                src={movie.posterUrl}
                alt={movie.title}
                sx={{
                  width: "100%",
                  borderRadius: 2,
                  boxShadow: "0 8px 32px rgba(0,0,0,0.2)",
                }}
              />
              <Box sx={{ position: "absolute", bottom: 16, right: 16 }}>
                <IconButton
                  onClick={handleLike}
                  sx={{
                    bgcolor: "white",
                    mr: 1,
                    "&:hover": { bgcolor: "#f5f5f5" },
                  }}
                >
                  <FavoriteIcon sx={{ color: liked ? "#ff4081" : "#666" }} />
                </IconButton>
                <IconButton
                  onClick={handleBookmark}
                  sx={{
                    bgcolor: "white",
                    "&:hover": { bgcolor: "#f5f5f5" },
                  }}
                >
                  <BookmarkIcon
                    sx={{ color: bookmarked ? "#667eea" : "#666" }}
                  />
                </IconButton>
              </Box>
            </Box>

            {/* Quick Stats */}
            <Box sx={{ mt: 3, textAlign: "center" }}>
              <Typography variant="h4" fontWeight="bold" color="primary">
                {movie.rating}
              </Typography>
              <Rating
                value={movie.rating / 2}
                precision={0.1}
                readOnly
                size="large"
              />
              <Typography variant="body2" color="text.secondary">
                IMDb Rating
              </Typography>
            </Box>
          </Grid>

          {/* Details Column */}
          <Grid item xs={12} md={8}>
            <Typography variant="h3" fontWeight="bold" gutterBottom>
              {movie.title}
            </Typography>

            {/* Year, Duration, Rating */}
            <Box sx={{ display: "flex", alignItems: "center", mb: 3 }}>
              <Chip label={movie.year} sx={{ mr: 1 }} />
              <Chip label={movie.duration} sx={{ mr: 1 }} />
              <Chip
                label={`${movie.rating}/10`}
                sx={{
                  bgcolor: "primary.main",
                  color: "white",
                  fontWeight: "bold",
                }}
              />
            </Box>

            {/* Genres */}
            <Box sx={{ mb: 3 }}>
              {movie.genre &&
                movie.genre.map((genre, index) => (
                  <Chip
                    key={index}
                    label={genre}
                    sx={{
                      mr: 1,
                      mb: 1,
                      bgcolor: "rgba(102, 126, 234, 0.1)",
                      color: "primary.main",
                    }}
                  />
                ))}
            </Box>

            {/* Description */}
            <Typography variant="body1" paragraph sx={{ lineHeight: 1.8 }}>
              {movie.description}
            </Typography>

            <Divider sx={{ my: 3 }} />

            {/* Cast & Crew */}
            <Grid container spacing={3}>
              {movie.director && (
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="subtitle1"
                    fontWeight="bold"
                    gutterBottom
                  >
                    Director
                  </Typography>
                  <Typography variant="body1">{movie.director}</Typography>
                </Grid>
              )}

              {movie.cast && movie.cast.length > 0 && (
                <Grid item xs={12} sm={6}>
                  <Typography
                    variant="subtitle1"
                    fontWeight="bold"
                    gutterBottom
                  >
                    Cast
                  </Typography>
                  <Typography variant="body1">
                    {movie.cast.join(", ")}
                  </Typography>
                </Grid>
              )}
            </Grid>

            {/* Action Buttons */}
            <Box sx={{ mt: 4, display: "flex", gap: 2, flexWrap: "wrap" }}>
              <Button
                variant="contained"
                size="large"
                startIcon={<PlayArrowIcon />}
                onClick={handleWatchTrailer}
                sx={{
                  px: 4,
                  background:
                    "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                  "&:hover": {
                    background:
                      "linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)",
                  },
                }}
              >
                Search Trailer
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={handleBookmark}
                startIcon={<BookmarkIcon />}
                sx={{ px: 4 }}
              >
                {bookmarked ? "Remove from Watchlist" : "Add to Watchlist"}
              </Button>
            </Box>
          </Grid>
        </Grid>
      </Paper>
    </Container>
  );
};

export default MovieDetails;
