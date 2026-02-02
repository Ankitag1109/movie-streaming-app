const express = require("express");
const router = express.Router();
const Movie = require("../models/Movie");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/roleMiddleware");

router.post("/test-no-auth", async (req, res) => {
  try {
    console.log("TEST: Creating movie without middleware");
    console.log("Request body:", req.body);

    const movie = new Movie({
      title: req.body.title || "Test Movie",
      description: req.body.description || "Test Description",
      rating: parseFloat(req.body.rating) || 5.0,
      releaseYear: parseInt(req.body.releaseYear) || 2024,
      duration: parseInt(req.body.duration) || 120,
      genre: ["Test"],
      director: "Test Director",
      cast: ["Test Cast"],
      posterUrl: req.body.posterUrl || "https://via.placeholder.com/500x750",
      createdBy: "test-user-id",
    });

    const savedMovie = await movie.save();
    console.log("TEST: Movie saved successfully:", savedMovie._id);

    res.status(201).json({
      success: true,
      message: "Movie saved without auth",
      movie: savedMovie,
    });
  } catch (error) {
    console.error("TEST Error:", error.message);
    res.status(500).json({
      error: "TEST Failed",
      message: error.message,
    });
  }
});

router.get("/", protect, async (req, res) => {
  try {
    console.log("Fetching movies from database...");
    const movies = await Movie.find().sort({ createdAt: -1 });

    if (!movies || movies.length === 0) {
      return res.json([]);
    }

    console.log(`Found ${movies.length} movies in database`);
    res.json(movies);
  } catch (error) {
    console.error("Error fetching movies:", error.message);
    res.status(500).json({
      error: "Failed to fetch movies",
      message: error.message,
    });
  }
});

router.post("/", protect, adminOnly, async (req, res) => {
  try {
    console.log("=== START MOVIE CREATION ===");
    console.log("Request body:", req.body);
    console.log("User from middleware:", req.user);

    const {
      title,
      description,
      rating,
      releaseYear,
      duration,
      genre,
      director,
      cast,
      posterUrl,
      trailerUrl,
      imdbId,
      isFeatured,
    } = req.body;

    if (
      !title ||
      !description ||
      !rating ||
      !releaseYear ||
      !duration ||
      !genre ||
      !director ||
      !cast ||
      !posterUrl
    ) {
      console.log("Missing required fields");
      return res.status(400).json({
        error: "Missing required fields",
        required: [
          "title",
          "description",
          "rating",
          "releaseYear",
          "duration",
          "genre",
          "director",
          "cast",
          "posterUrl",
        ],
      });
    }

    const movie = new Movie({
      title,
      description,
      rating: parseFloat(rating) || 0,
      releaseYear: parseInt(releaseYear) || new Date().getFullYear(),
      duration: parseInt(duration) || 120,
      genre: Array.isArray(genre) ? genre : [genre],
      director,
      cast: Array.isArray(cast) ? cast : cast.split(",").map((c) => c.trim()),
      posterUrl,
      trailerUrl: trailerUrl || "",
      imdbId: imdbId || "",
      isFeatured: isFeatured || false,
      createdBy: req.user ? req.user.id : null,
    });

    console.log("Saving movie to database...");
    const savedMovie = await movie.save();
    console.log("Movie created successfully:", savedMovie._id);
    console.log("=== END MOVIE CREATION ===");

    res.status(201).json(savedMovie);
  } catch (error) {
    console.error("Error creating movie:", error.message);
    console.error("Full error:", error);
    res.status(500).json({
      error: "Failed to create movie",
      message: error.message,
    });
  }
});

router.put("/:id", protect, adminOnly, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }

    const updatedFields = req.body;

    if (updatedFields.genre && typeof updatedFields.genre === "string") {
      updatedFields.genre = [updatedFields.genre];
    }

    if (updatedFields.cast && typeof updatedFields.cast === "string") {
      updatedFields.cast = updatedFields.cast.split(",").map((c) => c.trim());
    }

    if (updatedFields.rating)
      updatedFields.rating = parseFloat(updatedFields.rating);
    if (updatedFields.releaseYear)
      updatedFields.releaseYear = parseInt(updatedFields.releaseYear);
    if (updatedFields.duration)
      updatedFields.duration = parseInt(updatedFields.duration);

    Object.assign(movie, updatedFields);
    movie.updatedAt = Date.now();

    const updatedMovie = await movie.save();

    res.json(updatedMovie);
  } catch (error) {
    console.error("Error updating movie:", error.message);
    if (error.kind === "ObjectId") {
      return res.status(404).json({ error: "Movie not found" });
    }
    res.status(500).json({
      error: "Failed to update movie",
      message: error.message,
    });
  }
});

router.delete("/:id", protect, adminOnly, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }

    await movie.deleteOne();

    res.json({ message: "Movie deleted successfully" });
  } catch (error) {
    console.error("Error deleting movie:", error.message);
    if (error.kind === "ObjectId") {
      return res.status(404).json({ error: "Movie not found" });
    }
    res.status(500).json({
      error: "Failed to delete movie",
      message: error.message,
    });
  }
});

router.get("/:id", protect, async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({ error: "Movie not found" });
    }

    res.json(movie);
  } catch (error) {
    console.error("Error fetching movie:", error.message);
    if (error.kind === "ObjectId") {
      return res.status(404).json({ error: "Movie not found" });
    }
    res.status(500).json({
      error: "Failed to fetch movie",
      message: error.message,
    });
  }
});

module.exports = router;
