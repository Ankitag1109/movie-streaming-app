const axios = require("axios");
const cheerio = require("cheerio");

const IMDB_URL = "https://www.imdb.com/chart/top/";

const fetchTopMovies = async () => {
  try {
    const { data } = await axios.get(IMDB_URL, {
      headers: {
        "User-Agent": "Mozilla/5.0",
      },
    });

    const $ = cheerio.load(data);
    const movies = [];

    $(".ipc-metadata-list-summary-item").each((i, el) => {
      const title = $(el)
        .find("h3")
        .text()
        .replace(/^\d+\.\s*/, "");

      const rating = $(el).find(".ratingGroup--imdb-rating").text().trim();

      const poster = $(el).find("img").attr("src");

      movies.push({
        title,
        rating: parseFloat(rating),
        poster,
      });
    });

    return movies;
  } catch (error) {
    console.error("IMDb fetch error:", error.message);
    return [];
  }
};

module.exports = fetchTopMovies;
