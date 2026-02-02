import { Card, CardContent, Typography, CardMedia } from "@mui/material";

function MovieCard({ movie }) {
  return (
    <Card sx={{ width: 250 }}>
      <CardMedia
        component="img"
        height="350"
        image={movie.poster || "https://via.placeholder.com/250x350"}
        alt={movie.title}
      />

      <CardContent>
        <Typography variant="h6">{movie.title}</Typography>
        <Typography variant="body2">Rating: {movie.rating}</Typography>
        <Typography variant="body2">Duration: {movie.duration} min</Typography>
      </CardContent>
    </Card>
  );
}

export default MovieCard;
