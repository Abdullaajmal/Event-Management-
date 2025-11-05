import { useState } from "react";
import { apiRequest, getToken } from "../api/client";
import { useNavigate } from "react-router-dom";

export default function CreateExpo() {
  const nav = useNavigate();
  const [title, setTitle] = useState("");
  const [location, setLocation] = useState("");
  const [dateStart, setDateStart] = useState("");
  const [dateEnd, setDateEnd] = useState("");
  const [theme, setTheme] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState("");

  const onSubmit = async (e) => {
    e.preventDefault();
    try {
      await apiRequest("/api/expos", {
        method: "POST",
        token: getToken(),
        body: { title, location, dateStart, dateEnd, theme, description }
      });
      nav("/expos");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div>
      <h2>Create Expo</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={onSubmit}>
        <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input placeholder="Location" value={location} onChange={(e) => setLocation(e.target.value)} />
        <input type="date" value={dateStart} onChange={(e) => setDateStart(e.target.value)} />
        <input type="date" value={dateEnd} onChange={(e) => setDateEnd(e.target.value)} />
        <input placeholder="Theme" value={theme} onChange={(e) => setTheme(e.target.value)} />
        <textarea placeholder="Description" value={description} onChange={(e) => setDescription(e.target.value)} />
        <button type="submit">Create</button>
      </form>
    </div>
  );
}


