const mongoose = require("mongoose");

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Description is required"],
    },
    rating: {
      type: Number,
      required: [true, "Rating is required"],
      min: [0, "Rating must be at least 0"],
      max: [10, "Rating cannot exceed 10"],
      default: 0,
    },
    releaseYear: {
      type: Number,
      required: [true, "Release year is required"],
      min: [1888, "Release year must be 1888 or later"],
      max: [
        new Date().getFullYear() + 5,
        "Release year cannot be more than 5 years in the future",
      ],
    },
    duration: {
      type: Number,
      required: [true, "Duration is required"],
      min: [1, "Duration must be at least 1 minute"],
    },
    genre: [
      {
        type: String,
        required: [true, "At least one genre is required"],
      },
    ],
    director: {
      type: String,
      required: [true, "Director is required"],
      trim: true,
    },
    cast: [
      {
        type: String,
        required: [true, "At least one cast member is required"],
        trim: true,
      },
    ],
    posterUrl: {
      type: String,
      required: [true, "Poster URL is required"],
      trim: true,
    },
    trailerUrl: {
      type: String,
      trim: true,
      default: "",
    },
    imdbId: {
      type: String,
      trim: true,
      default: "",
    },
    isFeatured: {
      type: Boolean,
      default: false,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

movieSchema.index({ title: "text", description: "text", director: "text" });
movieSchema.index({ rating: -1 });
movieSchema.index({ releaseYear: -1 });
movieSchema.index({ isFeatured: 1 });
movieSchema.index({ createdAt: -1 });

movieSchema.virtual("formattedDuration").get(function () {
  const hours = Math.floor(this.duration / 60);
  const minutes = this.duration % 60;
  return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
});

module.exports = mongoose.model("Movie", movieSchema);
