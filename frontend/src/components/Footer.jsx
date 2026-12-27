
import { Link } from "react-router-dom";
import { Activity } from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer
      style={{
        background: "#0b1220",
        borderTop: "1px solid #1e293b",
        padding: "35px 6%",
        color: "#94a3b8"
      }}
    >
      <div
        style={{
          maxWidth: "1200px",
          margin: "0 auto",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "25px"
        }}
      >
        <div>
          <Link
            to="/"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "9px",
              color: "#ffffff",
              textDecoration: "none",
              fontSize: "21px",
              fontWeight: "700"
            }}
          >
            <Activity color="#22c55e" size={25} />
            Krikbuzz Live
          </Link>

          <p style={{ fontSize: "13px", marginTop: "10px" }}>
            Your world of cricket, live and in real time.
          </p>
        </div>

        <nav
          style={{
            display: "flex",
            gap: "22px",
            flexWrap: "wrap"
          }}
        >
          <Link to="/" style={linkStyle}>Home</Link>
          <Link to="/live-scores" style={linkStyle}>Live Scores</Link>
          <Link to="/teams" style={linkStyle}>Teams</Link>
        </nav>
      </div>

      <div
        style={{
          maxWidth: "1200px",
          margin: "25px auto 0",
          paddingTop: "18px",
          borderTop: "1px solid #1e293b",
          textAlign: "center",
          fontSize: "12px"
        }}
      >
        Â© {currentYear} Krikbuzz Live. All rights reserved.
      </div>
    </footer>
  );
}

const linkStyle = {
  color: "#94a3b8",
  textDecoration: "none",
  fontSize: "14px"
};

