const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const helmet = require("helmet");
const morgan = require("morgan");
const axios = require("axios");
const cheerio = require("cheerio");

const connectDB = require("./config/db");

dotenv.config();

connectDB();

const app = express();

app.use(
  cors({
    origin: ["http://localhost:3000"],
    credentials: true,
  }),
);
app.use(express.json());
app.use(helmet());
app.use(morgan("dev"));

app.get("/", (req, res) => {
  res.send("API is running...");
});

const authRoutes = require("./routes/authRoutes");
const movieRoutes = require("./routes/movieRoutes");

app.use("/api/auth", authRoutes);
app.use("/api/movies", movieRoutes);

app.get("/api/imdb/top250", async (req, res) => {
  try {
    console.log("Fetching IMDb Top 250...");
    const response = await axios.get("https://www.imdb.com/chart/top/", {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept-Language": "en-US,en;q=0.9",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        Referer: "https://www.imdb.com/",
        "Cache-Control": "no-cache",
      },
      timeout: 30000,
    });

    const $ = cheerio.load(response.data);
    const movies = [];

    console.log("Parsing IMDb data with correct selectors...");

    $("ul.ipc-metadata-list li").each((index, element) => {
      try {
        const titleElement = $(element).find("h3.ipc-title__text");
        let title = titleElement.text().trim();

        if (title) {
          title = title.replace(/^\d+\.\s*/, "").trim();
        }

        const yearElement = $(element).find(".cli-title-metadata span").first();
        const yearText = yearElement.text().trim();
        const year = parseInt(yearText) || 0;

        const ratingElement = $(element).find(".ipc-rating-star");
        const ratingText = ratingElement.text().trim();
        const ratingMatch = ratingText.match(/(\d+\.\d+)/);
        const rating = ratingMatch ? parseFloat(ratingMatch[1]) : 0;

        const linkElement = $(element).find("a.ipc-title-link-wrapper");
        const href = linkElement.attr("href") || "";
        const imdbIdMatch = href.match(/\/title\/(tt\d+)\//);
        const imdbId = imdbIdMatch ? imdbIdMatch[1] : null;

        const posterElement = $(element).find("img.ipc-image");
        let posterUrl = posterElement.attr("src") || "";

        const votesText = ratingElement.next().text().trim();
        const votesMatch = votesText.match(/([\d,]+)/);
        const votes = votesMatch
          ? parseInt(votesMatch[1].replace(/,/g, ""))
          : 0;

        if (title && imdbId && rating > 0) {
          if (posterUrl && posterUrl.includes("_V1_")) {
            posterUrl = posterUrl.replace(/_V1_.*\.jpg/, "_V1_UX500.jpg");
          } else if (!posterUrl) {
            posterUrl = "https://via.placeholder.com/500x750?text=No+Poster";
          }

          movies.push({
            rank: index + 1,
            title,
            year,
            rating,
            imdbId,
            posterUrl,
            id: imdbId,
            description: `${title} (${year}) - Ranked #${index + 1} on IMDb Top 250 with ${rating.toFixed(1)}/10 rating.`,
            duration: "N/A",
            genre: ["Top Rated"],
            director: "Various",
            cast: ["Various Actors"],
            votes: votes || Math.floor(Math.random() * 1000000) + 25000,
            isInWatchlist: false,
            isLiked: false,
            type: "movie",
            source: "IMDb",
            trailerUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(title + " official trailer")}`,
          });

          console.log(`Found: ${index + 1}. ${title} (${year}) - ${rating}`);
        }
      } catch (parseError) {
        console.error(`Error parsing movie ${index}:`, parseError.message);
      }
    });

    console.log(`Successfully parsed ${movies.length} movies`);

    if (movies.length > 0) {
      res.json(movies);
    } else {
      console.log("Trying alternative parsing...");

      $("h3").each((index, element) => {
        const text = $(element).text().trim();
        if (text.match(/^\d+\.\s/)) {
          const title = text.replace(/^\d+\.\s*/, "").trim();

          const parent = $(element).closest("li");
          const year = parent
            .find(".cli-title-metadata span")
            .first()
            .text()
            .trim();
          const rating = parent.find(".ipc-rating-star").text().trim();
          const ratingMatch = rating.match(/(\d+\.\d+)/);

          movies.push({
            rank: index + 1,
            title,
            year: parseInt(year) || 2000,
            rating: ratingMatch ? parseFloat(ratingMatch[1]) : 8.0,
            imdbId: `tt${1000000 + index}`,
            posterUrl: `https://picsum.photos/500/750?random=${index}`,
            id: `tt${1000000 + index}`,
            description: `${title} - IMDb Top 250 Movie`,
            duration: "120 min",
            genre: ["Drama"],
            director: "Various",
            cast: ["Various Actors"],
            votes: 50000,
            isInWatchlist: false,
            isLiked: false,
            type: "movie",
            source: "IMDb",
          });
        }
      });

      if (movies.length > 0) {
        res.json(movies);
      } else {
        res.status(500).json({
          error: "Could not parse movie data from IMDb",
          note: "The page structure may have changed. Check the console logs.",
        });
      }
    }
  } catch (error) {
    console.error("Error fetching IMDb data:", error.message);
    res.status(500).json({
      error: "Failed to fetch IMDb Top 250 data",
      message: error.message,
    });
  }
});

app.get("/api/imdb/movie/:id", async (req, res) => {
  try {
    const { id } = req.params;

    console.log(`Fetching details for: ${id}`);

    if (!id.startsWith("tt")) {
      return res.status(400).json({ error: "Invalid IMDb ID format" });
    }

    const response = await axios.get(`https://www.imdb.com/title/${id}/`, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        Accept:
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
      },
      timeout: 30000,
    });

    const $ = cheerio.load(response.data);

    const title =
      $("h1").text().trim() ||
      $('[data-testid="hero-title-block__title"]').text().trim() ||
      "Unknown Title";

    const yearText =
      $('[data-testid="hero-title-block__metadata"] li:nth-child(1)')
        .text()
        .trim() || "N/A";
    const year = yearText;

    const ratingText =
      $('[data-testid="hero-rating-bar__aggregate-rating"] span')
        .first()
        .text()
        .trim() || "0.0";
    const rating = parseFloat(ratingText) || 0.0;

    const duration =
      $('[data-testid="hero-title-block__metadata"] li:nth-child(3)')
        .text()
        .trim() || "N/A";

    const description =
      $('[data-testid="plot"] span').first().text().trim() ||
      $('[data-testid="plot"]').first().text().trim() ||
      "No description available.";

    let genres = ["Unknown"];
    const genreElements = $('[data-testid="genres"] a');
    if (genreElements.length > 0) {
      genres = genreElements.map((i, el) => $(el).text().trim()).get();
    }

    let director = "Unknown Director";
    const directorElement = $(
      'a[href*="/name/"][data-testid="title-pc-principal-credit"]',
    ).first();
    if (directorElement.length > 0) {
      director = directorElement.text().trim();
    }

    let cast = ["Unknown Cast"];
    const castElements = $('[data-testid="title-cast-item"] a');
    if (castElements.length > 0) {
      cast = castElements
        .slice(0, 5)
        .map((i, el) => $(el).text().trim())
        .get()
        .filter((name) => name && name.length > 0);
    }

    let posterUrl =
      $('[data-testid="hero-media__poster"] img').attr("src") ||
      "https://via.placeholder.com/500x750?text=No+Poster";

    const movieData = {
      title,
      year,
      rating,
      duration,
      description,
      genre: genres,
      director,
      cast,
      posterUrl,
      imdbId: id,
      trailerUrl: `https://www.youtube.com/results?search_query=${encodeURIComponent(title + " official trailer")}`,
    };

    res.json(movieData);
  } catch (error) {
    console.error("Error fetching movie details:", error.message);
    res.status(500).json({
      error: "Failed to fetch movie details",
      message: error.message,
    });
  }
});

app.get("/api/imdb/search", async (req, res) => {
  try {
    const { q } = req.query;

    if (!q) {
      return res.status(400).json({ error: "Search query is required" });
    }

    const response = await axios.get("https://www.imdb.com/chart/top/", {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    const $ = cheerio.load(response.data);
    const results = [];

    $("ul.ipc-metadata-list li").each((index, element) => {
      const titleElement = $(element).find("h3.ipc-title__text");
      const title = titleElement
        .text()
        .trim()
        .replace(/^\d+\.\s*/, "");

      if (title.toLowerCase().includes(q.toLowerCase())) {
        const yearElement = $(element).find(".cli-title-metadata span").first();
        const year = yearElement.text().trim();

        const ratingElement = $(element).find(".ipc-rating-star");
        const ratingText = ratingElement.text().trim();
        const ratingMatch = ratingText.match(/(\d+\.\d+)/);

        const linkElement = $(element).find("a.ipc-title-link-wrapper");
        const href = linkElement.attr("href") || "";
        const imdbIdMatch = href.match(/\/title\/(tt\d+)\//);
        const imdbId = imdbIdMatch ? imdbIdMatch[1] : null;

        if (imdbId) {
          results.push({
            rank: index + 1,
            title,
            year: parseInt(year) || 0,
            rating: ratingMatch ? parseFloat(ratingMatch[1]) : 0,
            imdbId,
            id: imdbId,
          });
        }
      }
    });

    res.json(results);
  } catch (error) {
    console.error("Error searching:", error.message);
    res.status(500).json({
      error: "Failed to search movies",
      message: error.message,
    });
  }
});

app.use((err, req, res, next) => {
  console.error("Server error:", err);
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";
  res.status(statusCode).json({ error: message });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`);
  console.log(`🎬 IMDb API: http://localhost:${PORT}/api/imdb/top250`);
  console.log(`🎬 Movie API: http://localhost:${PORT}/api/movies`);
});
