
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Shield, Trophy, Users, RefreshCw, AlertCircle } from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchTeams = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/teams");

      setTeams(response.data.teams || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load teams. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeams();
  }, []);

  return (
    <div style={styles.page}>
      <Navbar />

      <main style={styles.container}>
        <header style={styles.heading}>
          <span style={styles.eyebrow}>
            <Trophy size={16} /> CRICKET TEAMS
          </span>

          <h1>
            Explore <span style={styles.highlight}>Teams</span>
          </h1>

          <p>
            Discover cricket teams and explore their match history.
          </p>
        </header>

        <div style={styles.toolbar}>
          <span style={styles.count}>
            <Users size={18} />
            {teams.length} Teams
          </span>

          <button
            style={styles.refresh}
            onClick={fetchTeams}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {loading && (
          <div style={styles.message}>
            Loading teams...
          </div>
        )}

        {!loading && error && (
          <div style={styles.error}>
            <AlertCircle size={20} />
            <p>{error}</p>

            <button onClick={fetchTeams}>
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && teams.length === 0 && (
          <div style={styles.empty}>
            <Shield size={40} />
            <h3>No teams available</h3>
            <p>
              Teams will appear when match records are available.
            </p>
          </div>
        )}

        {!loading && !error && teams.length > 0 && (
          <section style={styles.grid}>
            {teams.map((team) => (
              <article key={team.shortName} style={styles.card}>
                <div style={styles.icon}>
                  <Shield size={30} />
                </div>

                <h2>{team.name}</h2>

                <span style={styles.shortName}>
                  {team.shortName}
                </span>

                <div style={styles.matchCount}>
                  <Trophy size={16} />
                  {team.matchCount} Matches
                </div>

                <Link
                  to={`/teams/${encodeURIComponent(team.shortName)}`}
                  style={styles.link}
                >
                  View Team Details →
                </Link>
              </article>
            ))}
          </section>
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
    color: "#ffffff"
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
  highlight: {
    color: "#22c55e"
  },
  toolbar: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "25px"
  },
  count: {
    display: "flex",
    alignItems: "center",
    gap: "9px",
    color: "#cbd5e1"
  },
  refresh: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 16px",
    background: "#172337",
    color: "#fff",
    border: "1px solid #29374b",
    borderRadius: "8px",
    cursor: "pointer"
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
    gap: "22px"
  },
  card: {
    background: "#111d30",
    border: "1px solid #26364d",
    borderRadius: "15px",
    padding: "28px",
    textAlign: "center"
  },
  icon: {
    width: "65px",
    height: "65px",
    margin: "0 auto 18px",
    borderRadius: "50%",
    background: "#173b2b",
    color: "#22c55e",
    display: "flex",
    alignItems: "center",
    justifyContent: "center"
  },
  shortName: {
    display: "inline-block",
    marginTop: "5px",
    color: "#22c55e",
    fontWeight: "700",
    fontSize: "13px"
  },
  matchCount: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "8px",
    margin: "22px 0",
    color: "#cbd5e1",
    fontSize: "14px"
  },
  link: {
    display: "block",
    padding: "12px",
    background: "#166534",
    color: "#fff",
    borderRadius: "8px",
    textDecoration: "none"
  },
  message: {
    padding: "50px",
    textAlign: "center",
    color: "#cbd5e1"
  },
  error: {
    textAlign: "center",
    padding: "40px",
    color: "#f87171"
  },
  empty: {
    textAlign: "center",
    padding: "60px 15px",
    color: "#94a3b8"
  }
};
