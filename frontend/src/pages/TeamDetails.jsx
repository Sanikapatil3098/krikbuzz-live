
import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import {
  Activity,
  Users,
  Crown,
  UserRound,
  ArrowLeft,
  AlertCircle,
  RefreshCw,
  Shield,
  Trophy,
  CalendarDays,
  MapPin
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";
import "./TeamDetails.css";

export default function TeamDetails() {
  const { shortName } = useParams();
  const navigate = useNavigate();

  const [team, setTeam] = useState(null);
  const [matches, setMatches] = useState([]);

  const [squad, setSquad] = useState({
    batters: [],
    bowlers: [],
    allRounders: [],
    wicketkeepers: [],
    captain: null,
    totalPlayers: 0
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch team details
  const fetchTeamDetails = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/teams/${encodeURIComponent(shortName)}`
      );

      if (!response.data?.success || !response.data?.team) {
        throw new Error("Invalid team details response.");
      }

      const data = response.data;
      const squadData = data.squad || {};

      // Team information
      setTeam(data.team);

      // Squad information
      setSquad({
        batters: Array.isArray(squadData.batters)
          ? squadData.batters
          : [],

        bowlers: Array.isArray(squadData.bowlers)
          ? squadData.bowlers
          : [],

        allRounders: Array.isArray(squadData.allRounders)
          ? squadData.allRounders
          : [],

        wicketkeepers: Array.isArray(squadData.wicketkeepers)
          ? squadData.wicketkeepers
          : [],

        captain: squadData.captain || null,

        totalPlayers: Number(squadData.totalPlayers) || 0
      });

      // Match information
      setMatches(
        Array.isArray(data.matches)
          ? data.matches
          : []
      );

    } catch (err) {
      console.error("Team details error:", err);

      setTeam(null);
      setMatches([]);

      setSquad({
        batters: [],
        bowlers: [],
        allRounders: [],
        wicketkeepers: [],
        captain: null,
        totalPlayers: 0
      });

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load team details."
      );

    } finally {
      setLoading(false);
    }
  }, [shortName]);

  useEffect(() => {
    fetchTeamDetails();
  }, [fetchTeamDetails]);

  // Get team name
  const getTeamName = (value) => {
    if (typeof value === "string") return value;
    return value?.name || "TBA";
  };

  // Format match date
  const formatDate = (value) => {
    if (!value) return "Date not announced";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return "Date not available";
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  };

  // Navigate to player profile
  const handlePlayerClick = (player) => {
    if (!player?._id) return;

    navigate(
      `/players/${encodeURIComponent(player._id)}`
    );
  };

  // Render player card
  const renderPlayerCard = (player) => {
    const isCaptain =
      player.isCaptain ||
      (squad.captain?._id &&
        squad.captain._id === player._id);

    return (
      <article
        className="squad-player-card"
        key={player._id}
        onClick={() => handlePlayerClick(player)}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            handlePlayerClick(player);
          }
        }}
        role="button"
        tabIndex={0}
        aria-label={`View ${player.name} profile`}
      >
        <div className="squad-player-image">
          {player.image ? (
            <img
              src={player.image}
              alt={player.name}
              loading="lazy"
              onError={(event) => {
                event.currentTarget.style.display = "none";
              }}
            />
          ) : (
            <UserRound size={35} />
          )}
        </div>

        <div className="squad-player-info">
          <h4>{player.name}</h4>

          <span>{player.role || "Player"}</span>

          {isCaptain && (
            <span className="squad-captain-badge">
              <Crown size={13} />
              Captain
            </span>
          )}

          {player.isWicketkeeper && (
            <span className="squad-wicketkeeper-badge">
              Wicketkeeper
            </span>
          )}
        </div>
      </article>
    );
  };

  // Render player categories
  const renderPlayerCategory = (title, players) => {
    return (
      <div className="squad-category" key={title}>
        <h3>
          {title} ({players.length})
        </h3>

        {players.length === 0 ? (
          <p className="squad-category-empty">
            No {title.toLowerCase()} available.
          </p>
        ) : (
          <div className="squad-players-grid">
            {players.map(renderPlayerCard)}
          </div>
        )}
      </div>
    );
  };

  const hasPlayers = [
    squad.batters,
    squad.bowlers,
    squad.allRounders,
    squad.wicketkeepers
  ].some((players) => players.length > 0);

  // Loading state
  if (loading) {
    return (
      <div className="app-shell">
        <Navbar />

        <main className="team-details-page">
          <div className="team-details-message">
            <Activity size={30} />
            <p>Loading team details...</p>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // Error state
  if (error || !team) {
    return (
      <div className="app-shell">
        <Navbar />

        <main className="team-details-page">
          <div className="team-details-message">
            <AlertCircle size={35} />

            <h2>Unable to load team</h2>

            <p>{error || "Team not found."}</p>

            <button onClick={fetchTeamDetails}>
              <RefreshCw size={16} />
              Try Again
            </button>

            <button onClick={() => navigate("/teams")}>
              <ArrowLeft size={16} />
              Back to Teams
            </button>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Navbar />

      <main className="team-details-page">

        {/* Back Navigation */}
        <Link to="/teams" className="team-back-link">
          <ArrowLeft size={17} />
          Back to Teams
        </Link>

        {/* Team Header */}
        <section className="team-details-heading">
          <div className="team-details-icon">
            <Shield size={38} />
          </div>

          <div>
            <span className="team-details-eyebrow">
              <Trophy size={15} />
              CRICKET TEAM
            </span>

            <h1>{team.name}</h1>

            <span className="team-details-shortname">
              {team.shortName}
            </span>
          </div>

          <button
            className="team-refresh-button"
            onClick={fetchTeamDetails}
            disabled={loading}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </section>

        {/* Team Statistics */}
        <section className="team-details-stats">

          <article className="team-stat-card">
            <Trophy size={24} />

            <div>
              <strong>{team.matchCount ?? 0}</strong>
              <span>Total Matches</span>
            </div>
          </article>

          <article className="team-stat-card">
            <Activity size={24} />

            <div>
              <strong>{matches.length}</strong>
              <span>Available Records</span>
            </div>
          </article>

          <article className="team-stat-card">
            <Users size={24} />

            <div>
              <strong>{squad.totalPlayers}</strong>
              <span>Total Players</span>
            </div>
          </article>

        </section>

        {/* Team Squad */}
        <section className="team-squad-section">

          <div className="team-squad-heading">
            <div>
              <span>TEAM PLAYERS</span>
              <h2>Team Squad</h2>
            </div>

            <span>
              <Users size={17} />
              {squad.totalPlayers} Players
            </span>
          </div>

          {!hasPlayers ? (
            <div className="team-squad-empty">
              <Users size={38} />

              <h3>Squad Not Available</h3>

              <p>
                Player information for {team.name} is
                currently unavailable.
              </p>
            </div>
          ) : (
            <>
              {renderPlayerCategory(
                "Batters",
                squad.batters
              )}

              {renderPlayerCategory(
                "Bowlers",
                squad.bowlers
              )}

              {renderPlayerCategory(
                "All-Rounders",
                squad.allRounders
              )}

              {renderPlayerCategory(
                "Wicketkeepers",
                squad.wicketkeepers
              )}
            </>
          )}

        </section>

        {/* Team Matches */}
        <section className="team-matches-section">

          <div className="team-matches-heading">
            <div>
              <span>TEAM HISTORY</span>
              <h2>{team.name} Matches</h2>
            </div>

            <span>{matches.length} Matches</span>
          </div>

          {matches.length === 0 ? (
            <div className="team-empty-state">
              <Activity size={35} />

              <h3>No matches available</h3>

              <p>
                No match records are currently available
                for this team.
              </p>
            </div>
          ) : (
            <div className="team-matches-grid">

              {matches.map((match) => {
                const status = String(
                  match.status || "upcoming"
                ).toLowerCase();

                return (
                  <article
                    className="team-match-card"
                    key={match._id || match.id}
                    onClick={() =>
                      navigate(
                        `/matches/${encodeURIComponent(
                          match._id || match.id
                        )}`
                      )
                    }
                  >
                    <div className="team-match-top">
                      <span>
                        {match.format || "CRICKET"}
                      </span>

                      <span
                        className={`team-match-status ${status}`}
                      >
                        {status.toUpperCase()}
                      </span>
                    </div>

                    <div className="team-match-teams">
                      <strong>
                        {getTeamName(match.team1)}
                      </strong>

                      <span>VS</span>

                      <strong>
                        {getTeamName(match.team2)}
                      </strong>
                    </div>

                    <div className="team-match-info">

                      <span>
                        <MapPin size={14} />
                        {match.venue || "Venue TBA"}
                      </span>

                      <span>
                        <CalendarDays size={14} />
                        {formatDate(match.startTime)}
                      </span>

                    </div>

                    <div className="team-match-footer">
                      View Match Details
                      <span>→</span>
                    </div>

                  </article>
                );
              })}

            </div>
          )}

        </section>

      </main>

      <Footer />
    </div>
  );
}
