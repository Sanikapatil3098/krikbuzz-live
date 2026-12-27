
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Clock3, MapPin, RefreshCw } from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

export default function Schedule() {
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [format, setFormat] = useState("ALL");

  const fetchSchedule = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/matches");

      const allMatches = response.data.matches || [];

      const upcoming = allMatches
        .filter((match) => match.status === "upcoming")
        .sort((a, b) => {
          if (!a.startTime) return 1;
          if (!b.startTime) return -1;
          return new Date(a.startTime) - new Date(b.startTime);
        });

      setMatches(upcoming);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load match schedule."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSchedule();
  }, []);

  const filteredMatches = matches.filter(
    (match) => format === "ALL" || match.format === format
  );

  const dateText = (date) => {
    if (!date) return "Date to be announced";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Asia/Kolkata"
    }) + " IST";
  };

  return (
    <div style={styles.page}>
      <Navbar />

      <main style={styles.container}>
        <div style={styles.heading}>
          <span style={styles.eyebrow}>
            <CalendarDays size={16} /> CRICKET FIXTURES
          </span>

          <h1>Upcoming <span style={styles.highlight}>Matches</span></h1>

          <p>Explore upcoming cricket matches and fixtures.</p>
        </div>

        <div style={styles.toolbar}>
          <div style={styles.filters}>
            {["ALL", "TEST", "ODI", "T20", "T10"].map((item) => (
              <button
                key={item}
                onClick={() => setFormat(item)}
                style={{
                  ...styles.filter,
                  ...(format === item ? styles.activeFilter : {})
                }}
              >
                {item}
              </button>
            ))}
          </div>

          <button style={styles.refresh} onClick={fetchSchedule}>
            <RefreshCw size={16} /> Refresh
          </button>
        </div>

        {loading && (
          <p style={styles.message}>Loading upcoming matches...</p>
        )}

        {!loading && error && (
          <div style={styles.message}>
            <p>{error}</p>
            <button style={styles.refresh} onClick={fetchSchedule}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && filteredMatches.length === 0 && (
          <div style={styles.empty}>
            <CalendarDays size={40} />
            <h3>No upcoming matches found</h3>
            <p>New fixtures will appear here when available.</p>
          </div>
        )}

        {!loading && !error && filteredMatches.length > 0 && (
          <div style={styles.grid}>
            {filteredMatches.map((match) => (
              <article key={match._id} style={styles.card}>
                <div style={styles.cardTop}>
                  <span style={styles.format}>{match.format}</span>
                  <span style={styles.status}>UPCOMING</span>
                </div>

                <div style={styles.teams}>
                  <div>
                    <strong>{match.team1?.shortName}</strong>
                    <p>{match.team1?.name}</p>
                  </div>

                  <span style={styles.vs}>VS</span>

                  <div style={{ textAlign: "right" }}>
                    <strong>{match.team2?.shortName}</strong>
                    <p>{match.team2?.name}</p>
                  </div>
                </div>

                <div style={styles.details}>
                  <p>
                    <CalendarDays size={16} />
                    {dateText(match.startTime)}
                  </p>

                  <p>
                    <MapPin size={16} />
                    {match.venue || "Venue to be announced"}
                  </p>

                  <p>
                    <Clock3 size={16} />
                    {match.isDemo ? "Demo match" : "Official fixture"}
                  </p>
                </div>

                <Link
                  to={`/matches/${match._id}`}
                  style={styles.link}
                >
                  Match Details →
                </Link>
              </article>
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

const styles = {
  page: {
    minHeight: "100vh",
    background: "#080f1c",
    color: "#fff"
  },
  container: {
    maxWidth: "1200px",
    margin: "0 auto",
    padding: "55px 24px 80px"
  },
  heading: {
    marginBottom: "35px"
  },
  eyebrow: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    color: "#22c55e",
    fontSize: "13px",
    fontWeight: "700"
  },
  headingTitle: {
    fontSize: "36px"
  },
  highlight: {
    color: "#22c55e"
  },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "15px",
    flexWrap: "wrap",
    marginBottom: "25px"
  },
  filters: {
    display: "flex",
    gap: "8px",
    flexWrap: "wrap"
  },
  filter: {
    padding: "10px 17px",
    background: "#172337",
    color: "#cbd5e1",
    border: "1px solid #29374b",
    borderRadius: "8px",
    cursor: "pointer"
  },
  activeFilter: {
    background: "#16a34a",
    color: "#fff",
    borderColor: "#16a34a"
  },
  refresh: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    padding: "10px 16px",
    background: "#172337",
    color: "#fff",
    border: "1px solid #29374b",
    borderRadius: "8px",
    cursor: "pointer"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
    gap: "20px"
  },
  card: {
    background: "#111d30",
    border: "1px solid #26364d",
    borderRadius: "14px",
    padding: "22px"
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    marginBottom: "28px"
  },
  format: {
    color: "#94a3b8",
    fontSize: "12px"
  },
  status: {
    color: "#22c55e",
    fontSize: "12px",
    fontWeight: "bold"
  },
  teams: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "10px",
    marginBottom: "25px"
  },
  vs: {
    color: "#64748b",
    fontSize: "13px"
  },
  details: {
    borderTop: "1px solid #29374b",
    paddingTop: "12px",
    color: "#cbd5e1",
    fontSize: "13px"
  },
  link: {
    display: "block",
    marginTop: "18px",
    padding: "12px",
    textAlign: "center",
    background: "#166534",
    color: "#fff",
    borderRadius: "8px",
    textDecoration: "none"
  },
  message: {
    textAlign: "center",
    padding: "50px 15px",
    color: "#cbd5e1"
  },
  empty: {
    textAlign: "center",
    padding: "60px 15px",
    color: "#94a3b8"
  }
};
