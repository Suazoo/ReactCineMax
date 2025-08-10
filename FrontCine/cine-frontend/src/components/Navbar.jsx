import { Link } from "react-router-dom";

function Navbar() {
  return (
    <nav style={{
      padding: "16px",
      background: "#0b2545",
      color: "#fff",
      display: "flex",
      gap: "0.5rem", // espacio
      alignItems: "center"
    }}>
      <img src="/cine.png" alt="CineMax Logo" style={{ width: "40px", height: "40px", marginRight: "4px" }} /> {/* Logo más cerca del nombre */}
      <h2 style={{ margin: 0 }}>CineMax</h2>
      <Link to="/" style={{ color: "#fff", textDecoration: "none" }}>Inicio</Link>
    </nav>
  );
}

export default Navbar;
