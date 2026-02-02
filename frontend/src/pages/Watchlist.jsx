import React, { useState, useEffect, useContext } from "react";
import {
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  CardMedia,
  Box,
  Button,
  IconButton,
  Chip,
  Rating,
  Alert,
} from "@mui/material";
import { Link } from "react-router-dom";
import DeleteIcon from "@mui/icons-material/Delete";
import { AuthContext } from "../context/AuthContext";

const Watchlist = () => {
  const { user } = useContext(AuthContext);
  const [watchlist, setWatchlist] = useState([]);

  useEffect(() => {
    const savedWatchlist =
      localStorage.getItem(`watchlist_${user?.id}`) || "[]";
    setWatchlist(JSON.parse(savedWatchlist));
  }, [user]);

  const removeFromWatchlist = (movieId) => {
    const updatedWatchlist = watchlist.filter((movie) => movie.id !== movieId);
    setWatchlist(updatedWatchlist);
    localStorage.setItem(
      `watchlist_${user?.id}`,
      JSON.stringify(updatedWatchlist),
    );
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 6 }}>
      <Typography variant="h3" fontWeight="bold" gutterBottom>
        My Watchlist
      </Typography>

      {watchlist.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 8 }}>
          <Typography variant="h5" color="text.secondary" gutterBottom>
            Your watchlist is empty
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
            Start adding movies to watch later
          </Typography>
          <Button
            component={Link}
            to="/movies"
            variant="contained"
            sx={{
              background: "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
              "&:hover": {
                background: "linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)",
              },
            }}
          >
            Browse Movies
          </Button>
        </Box>
      ) : (
        <>
          <Alert severity="info" sx={{ mb: 3 }}>
            You have {watchlist.length} movies in your watchlist
          </Alert>

          <Grid container spacing={3}>
            {watchlist.map((movie) => (
              <Grid item xs={12} sm={6} md={4} key={movie.id}>
                <Card
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                  }}
                >
                  <Box sx={{ position: "relative" }}>
                    <CardMedia
                      component="img"
                      height="200"
                      image={movie.posterUrl}
                      alt={movie.title}
                      sx={{ objectFit: "cover" }}
                    />
                    <IconButton
                      onClick={() => removeFromWatchlist(movie.id)}
                      sx={{
                        position: "absolute",
                        top: 8,
                        right: 8,
                        bgcolor: "rgba(255,255,255,0.9)",
                        "&:hover": { bgcolor: "white" },
                      }}
                    >
                      <DeleteIcon color="error" />
                    </IconButton>
                  </Box>

                  <CardContent sx={{ flexGrow: 1 }}>
                    <Typography gutterBottom variant="h6" noWrap>
                      {movie.title}
                    </Typography>
                    <Typography
                      variant="body2"
                      color="text.secondary"
                      sx={{ mb: 1 }}
                    >
                      {movie.year}
                    </Typography>

                    <Box sx={{ display: "flex", alignItems: "center", mb: 2 }}>
                      <Rating value={movie.rating / 2} readOnly size="small" />
                      <Typography
                        variant="body2"
                        sx={{ ml: 1, fontWeight: "bold" }}
                      >
                        {movie.rating}
                      </Typography>
                    </Box>

                    <Box sx={{ mb: 2 }}>
                      {movie.genre.slice(0, 2).map((genre, index) => (
                        <Chip
                          key={index}
                          label={genre}
                          size="small"
                          sx={{
                            mr: 0.5,
                            mb: 0.5,
                            bgcolor: "rgba(102, 126, 234, 0.1)",
                            color: "#667eea",
                          }}
                        />
                      ))}
                    </Box>

                    <Button
                      component={Link}
                      to={`/movies/${movie.imdbId}`}
                      variant="contained"
                      fullWidth
                      size="small"
                      sx={{
                        background:
                          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        "&:hover": {
                          background:
                            "linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%)",
                        },
                      }}
                    >
                      View Details
                    </Button>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>
        </>
      )}
    </Container>
  );
};

export default Watchlist;
