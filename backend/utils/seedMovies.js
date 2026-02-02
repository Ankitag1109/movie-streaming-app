const Movie = require("../models/Movie");
const fetchTopMovies = require("./imdbFetcher");

const seedMovies = async () => {
  try {
    const count = await Movie.countDocuments();

    if (count > 0) {
      console.log("Movies already exist, skipping seeding");
      return;
    }

    console.log("Fetching movies from IMDb...");
    const movies = await fetchTopMovies();

    await Movie.insertMany(movies);
    console.log("IMDb movies inserted into DB");
  } catch (error) {
    console.error("Seeding error:", error.message);
  }
};

module.exports = seedMovies;
