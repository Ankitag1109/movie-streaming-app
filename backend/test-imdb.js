const axios = require("axios");
const cheerio = require("cheerio");

async function testIMDbScraping() {
  try {
    console.log("Testing IMDb scraping in detail...");
    const response = await axios.get("https://www.imdb.com/chart/top/", {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      },
    });

    const $ = cheerio.load(response.data);

    const fs = require("fs");
    fs.writeFileSync("imdb-page.html", response.data);

    console.log("\n=== DETAILED ANALYSIS ===");
    console.log(
      "1. Total ul.ipc-metadata-list li elements:",
      $("ul.ipc-metadata-list li").length,
    );

    const firstMovie = $("ul.ipc-metadata-list li").first();
    console.log("\n2. First movie HTML structure:");
    console.log(firstMovie.html().substring(0, 500));

    console.log("\n3. Elements found in first movie:");
    console.log(
      "- h3.ipc-title__text:",
      firstMovie.find("h3.ipc-title__text").text().trim(),
    );
    console.log("- .cli-title-metadata spans:");
    firstMovie.find(".cli-title-metadata span").each((i, el) => {
      console.log(`  ${i}: "${$(el).text().trim()}"`);
    });
    console.log(
      "- .ipc-rating-star:",
      firstMovie.find(".ipc-rating-star").text().trim(),
    );
    console.log(
      "- a.ipc-title-link-wrapper href:",
      firstMovie.find("a.ipc-title-link-wrapper").attr("href"),
    );
    console.log(
      "- img.ipc-image src:",
      firstMovie.find("img.ipc-image").attr("src"),
    );

    console.log("\n4. All movie titles found:");
    $("h3.ipc-title__text").each((i, el) => {
      const text = $(el).text().trim();
      if (text && !text.includes("Top 250")) {
        console.log(`${i}: ${text}`);
      }
    });
  } catch (error) {
    console.error("Test failed:", error.message);
  }
}

testIMDbScraping();
