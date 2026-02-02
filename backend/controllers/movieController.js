const Movie = require("../models/Movie");
const asyncHandler = require("express-async-handler");

const getMovies = asyncHandler(async (req, res) => {
  try {
    const movies = await Movie.find({})
      .sort({ createdAt: -1 })
      .populate("createdBy", "name email");

    res.json({
      success: true,
      count: movies.length,
      data: movies,
    });
  } catch (error) {
    console.error("Error fetching movies:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

const getMovieById = asyncHandler(async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id).populate(
      "createdBy",
      "name email",
    );

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: "Movie not found",
      });
    }

    res.json({
      success: true,
      data: movie,
    });
  } catch (error) {
    console.error("Error fetching movie:", error);
    if (error.kind === "ObjectId") {
      return res.status(404).json({
        success: false,
        message: "Movie not found",
      });
    }
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

const searchMovies = asyncHandler(async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Search query is required",
      });
    }

    const movies = await Movie.find({
      $or: [
        { title: { $regex: query, $options: "i" } },
        { description: { $regex: query, $options: "i" } },
        { director: { $regex: query, $options: "i" } },
        { cast: { $regex: query, $options: "i" } },
        { genre: { $regex: query, $options: "i" } },
      ],
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: movies.length,
      data: movies,
    });
  } catch (error) {
    console.error("Error searching movies:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

const sortMovies = asyncHandler(async (req, res) => {
  try {
    const { sortBy = "createdAt", order = "desc" } = req.query;
    const sortOrder = order === "asc" ? 1 : -1;

    let sortQuery = {};
    if (sortBy === "title") sortQuery = { title: sortOrder };
    else if (sortBy === "rating") sortQuery = { rating: sortOrder };
    else if (sortBy === "releaseYear") sortQuery = { releaseYear: sortOrder };
    else if (sortBy === "duration") sortQuery = { duration: sortOrder };
    else sortQuery = { createdAt: sortOrder };

    const movies = await Movie.find({}).sort(sortQuery);

    res.json({
      success: true,
      count: movies.length,
      data: movies,
    });
  } catch (error) {
    console.error("Error sorting movies:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

const getFeaturedMovies = asyncHandler(async (req, res) => {
  try {
    const movies = await Movie.find({ isFeatured: true }).sort({
      createdAt: -1,
    });

    res.json({
      success: true,
      count: movies.length,
      data: movies,
    });
  } catch (error) {
    console.error("Error fetching featured movies:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

const getRecentMovies = asyncHandler(async (req, res) => {
  try {
    const oneMonthAgo = new Date();
    oneMonthAgo.setMonth(oneMonthAgo.getMonth() - 1);

    const movies = await Movie.find({
      createdAt: { $gte: oneMonthAgo },
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: movies.length,
      data: movies,
    });
  } catch (error) {
    console.error("Error fetching recent movies:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

const getStats = asyncHandler(async (req, res) => {
  try {
    const totalMovies = await Movie.countDocuments();
    const featuredMovies = await Movie.countDocuments({ isFeatured: true });

    const avgRatingResult = await Movie.aggregate([
      {
        $group: {
          _id: null,
          avgRating: { $avg: "$rating" },
        },
      },
    ]);

    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    const recentAdditions = await Movie.countDocuments({
      createdAt: { $gte: oneWeekAgo },
    });

    const stats = {
      totalMovies,
      featuredMovies,
      avgRating: avgRatingResult[0]?.avgRating || 0,
      recentAdditions,
    };

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error("Error fetching movie stats:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

const addMovie = asyncHandler(async (req, res) => {
  try {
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

    const existingMovie = await Movie.findOne({
      title: new RegExp(`^${title}$`, "i"),
      releaseYear,
    });

    if (existingMovie) {
      return res.status(400).json({
        success: false,
        message: "Movie already exists",
      });
    }

    const movie = new Movie({
      title,
      description,
      rating: parseFloat(rating),
      releaseYear: parseInt(releaseYear),
      duration: parseInt(duration),
      genre: Array.isArray(genre) ? genre : [genre],
      director,
      cast: Array.isArray(cast) ? cast : cast.split(",").map((c) => c.trim()),
      posterUrl,
      trailerUrl,
      imdbId,
      isFeatured: isFeatured || false,
      createdBy: req.user.id,
    });

    const createdMovie = await movie.save();

    res.status(201).json({
      success: true,
      message: "Movie created successfully",
      data: createdMovie,
    });
  } catch (error) {
    console.error("Error adding movie:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

const updateMovie = asyncHandler(async (req, res) => {
  try {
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

    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: "Movie not found",
      });
    }

    movie.title = title || movie.title;
    movie.description = description || movie.description;
    movie.rating = rating ? parseFloat(rating) : movie.rating;
    movie.releaseYear = releaseYear ? parseInt(releaseYear) : movie.releaseYear;
    movie.duration = duration ? parseInt(duration) : movie.duration;
    movie.genre = genre
      ? Array.isArray(genre)
        ? genre
        : [genre]
      : movie.genre;
    movie.director = director || movie.director;
    movie.cast = cast
      ? Array.isArray(cast)
        ? cast
        : cast.split(",").map((c) => c.trim())
      : movie.cast;
    movie.posterUrl = posterUrl || movie.posterUrl;
    movie.trailerUrl = trailerUrl || movie.trailerUrl;
    movie.imdbId = imdbId || movie.imdbId;
    movie.isFeatured = isFeatured !== undefined ? isFeatured : movie.isFeatured;

    const updatedMovie = await movie.save();

    res.json({
      success: true,
      message: "Movie updated successfully",
      data: updatedMovie,
    });
  } catch (error) {
    console.error("Error updating movie:", error);
    if (error.kind === "ObjectId") {
      return res.status(404).json({
        success: false,
        message: "Movie not found",
      });
    }
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

const deleteMovie = asyncHandler(async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id);

    if (!movie) {
      return res.status(404).json({
        success: false,
        message: "Movie not found",
      });
    }

    await movie.remove();

    res.json({
      success: true,
      message: "Movie deleted successfully",
    });
  } catch (error) {
    console.error("Error deleting movie:", error);
    if (error.kind === "ObjectId") {
      return res.status(404).json({
        success: false,
        message: "Movie not found",
      });
    }
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message,
    });
  }
});

module.exports = {
  getMovies,
  getMovieById,
  searchMovies,
  sortMovies,
  getFeaturedMovies,
  getRecentMovies,
  getStats,
  addMovie,
  updateMovie,
  deleteMovie,
};
