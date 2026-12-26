import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, RefreshCw, Activity } from "lucide-react";
import Navbar from "../components/Navbar";
import "../App.css";
import "./LiveScores.css";

const API_URL = "http://localhost:5000/api/matches";

function LiveScores() {
  const navigate = useNavigate();
  const [matches, setMatches] = useState([]);
  const [filter, setFilter] = useState("All");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchMatches = async () => {
    try {
      setError("");
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to load matches.");
      }

      const data = await response.json();
      setMatches(data.matches || []);
    } catch (err) {
      setError("Unable to connect to the server. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMatches();
    const interval = setInterval(fetchMatches, 10000);
    return () => clearInterval(interval);
  }, []);

  const filteredMatches = useMemo(() => {
    return matches.filter((match) => {
      const status = String(match.status || "").toLowerCase();

      const isLive = status === "live";
      const isUpcoming = status === "upcoming";
      const isCompleted = status === "completed";

      const matchesFilter =
        filter === "All" ||
        (filter === "Live" && isLive) ||
        (filter === "Upcoming" && isUpcoming) ||
        (filter === "Completed" && isCompleted);

      const team1 = match.team1?.name || match.team1 || "";
      const team2 = match.team2?.name || match.team2 || "";

      const matchesSearch =
        `${team1} ${team2} ${match.format || ""}`
          .toLowerCase()
          .includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [matches, filter, search]);

  const getTeamName = (team) => {
    if (typeof team === "string") return team;
    return team?.name || "TBA";
  };

  return (
    <div className="app-shell">
      <Navbar />

      <main className="scores-page">
        <section className="scores-heading">
          <div>
            <span className="scores-eyebrow">
              <Activity size={15} /> CRICKET MATCH CENTRE
            </span>
            <h1>Live <span>Scores</span></h1>
            <p>Every run. Every wicket. Every moment.</p>
          </div>

          <button className="scores-refresh" onClick={fetchMatches}>
            <RefreshCw size={16} /> Refresh
          </button>
        </section>

        <section className="scores-toolbar">
          <div className="scores-filters">
            {["All", "Live", "Upcoming", "Completed"].map((item) => (
              <button
                key={item}
                onClick={() => setFilter(item)}
                className={filter === item ? "scores-filter-active" : ""}
              >
                {item}
              </button>
            ))}
          </div>

          <label className="scores-search">
            <Search size={17} />
            <input
              type="search"
              placeholder="Search teams..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>
        </section>

        <section className="scores-results">
          <div className="scores-results-title">
            <h2>Matches</h2>
            <span>{filteredMatches.length} matches</span>
          </div>

          {loading ? (
            <p className="scores-message">Loading matches...</p>
          ) : error ? (
            <div className="scores-message">
              <p>{error}</p>
              <button onClick={fetchMatches}>Try Again</button>
            </div>
          ) : filteredMatches.length === 0 ? (
            <div className="scores-empty">
              <Activity size={35} />
              <h3>No matches found</h3>
              <p>There are no matches available in this category.</p>
            </div>
          ) : (
            <div className="scores-grid">
              {filteredMatches.map((match) => (
                <article
  className="scores-card"
  key={match._id || match.id}
  onClick={() => navigate(`/match/${match._id || match.id}`)}
  role="button"
  tabIndex={0}
  onKeyDown={(e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      navigate(`/match/${match._id || match.id}`);
    }
  }}
></article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default LiveScores;
