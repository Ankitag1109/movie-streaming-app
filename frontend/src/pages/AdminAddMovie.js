import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/neuro.css";

const AdminAddMovie = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    director: "",
    year: new Date().getFullYear(),
    rating: 0,
    description: "",
    genres: [],
  });
  const [newGenre, setNewGenre] = useState("");

  const genresList = [
    "Action",
    "Comedy",
    "Drama",
    "Fantasy",
    "Horror",
    "Sci-Fi",
    "Romance",
    "Thriller",
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    alert("Movie added successfully!");
    navigate("/");
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const addGenre = (genre) => {
    if (!formData.genres.includes(genre) && genre.trim() !== "") {
      setFormData({
        ...formData,
        genres: [...formData.genres, genre],
      });
      setNewGenre("");
    }
  };

  const removeGenre = (genreToRemove) => {
    setFormData({
      ...formData,
      genres: formData.genres.filter((g) => g !== genreToRemove),
    });
  };

  return (
    <div className="neuro-card">
      <div
        style={{ display: "flex", alignItems: "center", marginBottom: "30px" }}
      >
        <button
          className="neuro-btn"
          onClick={() => navigate(-1)}
          style={{ marginRight: "20px", padding: "10px 20px" }}
        >
          ← Back
        </button>
        <h1
          style={{
            fontSize: "36px",
            color: "var(--text-dark)",
          }}
        >
          🎬 Add New Movie
        </h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div
          className="grid-container"
          style={{ gridTemplateColumns: "1fr 1fr" }}
        >
          <div style={{ marginBottom: "25px" }}>
            <label
              style={{
                color: "var(--text-dark)",
                marginBottom: "10px",
                display: "block",
              }}
            >
              Movie Title *
            </label>
            <input
              type="text"
              name="title"
              className="neuro-input"
              value={formData.title}
              onChange={handleChange}
              style={{ width: "100%" }}
              placeholder="Enter movie title"
              required
            />
          </div>

          <div style={{ marginBottom: "25px" }}>
            <label
              style={{
                color: "var(--text-dark)",
                marginBottom: "10px",
                display: "block",
              }}
            >
              Director *
            </label>
            <input
              type="text"
              name="director"
              className="neuro-input"
              value={formData.director}
              onChange={handleChange}
              style={{ width: "100%" }}
              placeholder="Enter director name"
              required
            />
          </div>

          <div style={{ marginBottom: "25px" }}>
            <label
              style={{
                color: "var(--text-dark)",
                marginBottom: "10px",
                display: "block",
              }}
            >
              Release Year *
            </label>
            <input
              type="number"
              name="year"
              className="neuro-input"
              value={formData.year}
              onChange={handleChange}
              style={{ width: "100%" }}
              min="1900"
              max={new Date().getFullYear() + 5}
              required
            />
          </div>

          <div style={{ marginBottom: "25px" }}>
            <label
              style={{
                color: "var(--text-dark)",
                marginBottom: "10px",
                display: "block",
              }}
            >
              Rating (0-5)
            </label>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <input
                type="range"
                name="rating"
                min="0"
                max="5"
                step="0.1"
                className="neuro-input"
                value={formData.rating}
                onChange={handleChange}
                style={{ flex: 1 }}
              />
              <span
                style={{
                  color: "var(--pastel-purple)",
                  fontSize: "20px",
                  fontWeight: "bold",
                  minWidth: "40px",
                }}
              >
                {formData.rating} ⭐
              </span>
            </div>
          </div>
        </div>

        <div style={{ marginBottom: "25px" }}>
          <label
            style={{
              color: "var(--text-dark)",
              marginBottom: "10px",
              display: "block",
            }}
          >
            Description *
          </label>
          <textarea
            name="description"
            className="neuro-input"
            value={formData.description}
            onChange={handleChange}
            style={{ width: "100%", height: "150px", resize: "vertical" }}
            placeholder="Enter movie description..."
            required
          />
        </div>

        <div style={{ marginBottom: "25px" }}>
          <label
            style={{
              color: "var(--text-dark)",
              marginBottom: "10px",
              display: "block",
            }}
          >
            Genres
          </label>
          <div
            style={{
              marginBottom: "15px",
              display: "flex",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            {formData.genres.map((genre) => (
              <div
                key={genre}
                className="neuro-tag"
                style={{ display: "flex", alignItems: "center", gap: "5px" }}
              >
                {genre}
                <button
                  type="button"
                  onClick={() => removeGenre(genre)}
                  style={{
                    background: "none",
                    border: "none",
                    color: "var(--text-dark)",
                    cursor: "pointer",
                    fontSize: "12px",
                  }}
                >
                  ×
                </button>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", gap: "10px", marginBottom: "15px" }}>
            <input
              type="text"
              className="neuro-input"
              value={newGenre}
              onChange={(e) => setNewGenre(e.target.value)}
              style={{ flex: 1 }}
              placeholder="Add a genre..."
            />
            <button
              type="button"
              className="neuro-btn"
              onClick={() => addGenre(newGenre)}
              style={{ padding: "10px 20px" }}
            >
              Add
            </button>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            {genresList.map((genre) => (
              <button
                key={genre}
                type="button"
                className="neuro-tag"
                onClick={() => addGenre(genre)}
                style={{ cursor: "pointer" }}
              >
                {genre}
              </button>
            ))}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginTop: "40px",
          }}
        >
          <button
            type="button"
            className="neuro-btn"
            onClick={() =>
              setFormData({
                title: "",
                director: "",
                year: new Date().getFullYear(),
                rating: 0,
                description: "",
                genres: [],
              })
            }
            style={{
              background:
                "linear-gradient(145deg, var(--pastel-peach), var(--pastel-yellow))",
            }}
          >
            Clear Form
          </button>

          <button
            type="submit"
            className="neuro-btn"
            style={{
              background:
                "linear-gradient(145deg, var(--pastel-green), var(--pastel-blue))",
            }}
          >
            🎬 Add Movie
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdminAddMovie;
