import {
  fetchIMDbTop250,
  fetchMovieDetails,
  searchIMDbMovies,
  testApiConnection,
} from "./api";

class MovieService {
  constructor() {
    this.silentTestConnection();
  }

  async silentTestConnection() {
    try {
      await testApiConnection();
      console.log("✅ Backend connection verified");
      return true;
    } catch (error) {
      console.log("⚠️ Note: Backend might not be running yet");
      return false;
    }
  }

  async getIMDbTop250() {
    try {
      console.log("Fetching IMDb Top 250 data...");
      const response = await fetchIMDbTop250();

      if (Array.isArray(response.data)) {
        console.log(`✅ Fetched ${response.data.length} movies`);
        return response.data;
      } else if (response.data && response.data.error) {
        throw new Error(response.data.error);
      } else {
        throw new Error("Unexpected data format from API");
      }
    } catch (error) {
      console.error("Error fetching movies:", error.message);
      throw error;
    }
  }

  async getMovieDetails(imdbId) {
    try {
      console.log(`Fetching details for movie: ${imdbId}`);
      const response = await fetchMovieDetails(imdbId);

      if (response.data && response.data.error) {
        throw new Error(response.data.error);
      }

      return response.data;
    } catch (error) {
      console.error("Error fetching movie details:", error.message);
      throw error;
    }
  }

  async searchMovies(query) {
    try {
      console.log(`Searching for: ${query}`);
      const response = await searchIMDbMovies(query);

      if (response.data && response.data.error) {
        throw new Error(response.data.error);
      }

      return response.data;
    } catch (error) {
      console.error("Error searching movies:", error.message);
      throw error;
    }
  }

  async filterByRating(minRating = 8.0) {
    try {
      const movies = await this.getIMDbTop250();
      return movies.filter((movie) => movie.rating >= minRating);
    } catch (error) {
      console.error("Error filtering movies:", error.message);
      throw error;
    }
  }

  async getMoviesByGenre(genre) {
    try {
      const movies = await this.getIMDbTop250();
      return movies.filter((movie) =>
        Array.isArray(movie.genre)
          ? movie.genre.some((g) =>
              g.toLowerCase().includes(genre.toLowerCase()),
            )
          : (movie.genre || "").toLowerCase().includes(genre.toLowerCase()),
      );
    } catch (error) {
      console.error("Error getting movies by genre:", error.message);
      throw error;
    }
  }
}

export default new MovieService();
