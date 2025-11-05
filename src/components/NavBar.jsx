import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, logout } = useAuth();
  return (
    <nav style={{ display: "flex", gap: 12, padding: 12, borderBottom: "1px solid #ddd" }}>
      <Link to="/">Events</Link>
      <Link to="/expos">Expos</Link>
      <Link to="/messages">Messages</Link>
      <Link to="/feedback">Feedback</Link>
      {user ? (
        <>
          <Link to="/bookings">My Bookings</Link>
          {(user.role === "organizer" || user.role === "admin") && (
            <Link to="/organizer">Organizer</Link>
          )}
          {user.role === "exhibitor" && (
            <Link to="/exhibitor/profile">Exhibitor Profile</Link>
          )}
          <span style={{ marginLeft: "auto" }}>Hi, {user.name}</span>
          <button onClick={logout}>Logout</button>
        </>
      ) : (
        <span style={{ marginLeft: "auto" }}>
          <Link to="/login">Login</Link>
        </span>
      )}
    </nav>
  );
}


