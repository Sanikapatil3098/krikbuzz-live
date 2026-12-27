import "./PlayerProfile.css";
import { useCallback, useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  ArrowLeft,
  UserRound,
  MapPin,
  Shield,
  CalendarDays,
  Activity,
  AlertCircle,
  RefreshCw,
  Trophy
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import api from "../services/api";
import "./PlayerProfile.css";

export default function PlayerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [player, setPlayer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPlayer = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get(
        `/players/${encodeURIComponent(id)}`
      );

      const data = response.data;

      if (!data?.success || !data?.player) {
        throw new Error(data?.message || "Player not found.");
      }

      setPlayer(data.player);
    } catch (err) {
      setPlayer(null);
      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load player details."
      );
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchPlayer();
  }, [fetchPlayer]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Not available";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric"
    });
  };

  const hasValue = (value) =>
    value !== null &&
    value !== undefined &&
    value !== "";

  const statistics = player?.statistics || {};

  const statItems = [
    ["Matches", statistics.matches],
    ["Runs", statistics.runs],
    ["Highest Score", statistics.highestScore],
    ["Batting Average", statistics.battingAverage],
    ["Strike Rate", statistics.strikeRate],
    ["Centuries", statistics.centuries],
    ["Half Centuries", statistics.halfCenturies],
    ["Wickets", statistics.wickets],
    ["Bowling Average", statistics.bowlingAverage],
    ["Economy", statistics.economy],
    ["Best Bowling", statistics.bestBowling]
  ].filter(([, value]) => hasValue(value));

  const statisticsVerified =
    Boolean(player?.statisticsSource) &&
    Boolean(player?.statisticsVerifiedAt) &&
    statItems.length > 0;

  return (
    <>
      <Navbar />

      <main className="player-profile-page">
        <button
          type="button"
          className="player-back-button"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={18} />
          Back
        </button>

        {loading && (
          <div className="player-state">
            <RefreshCw className="player-loading-icon" size={28} />
            <p>Loading player profile...</p>
          </div>
        )}

        {!loading && error && (
          <div className="player-state player-error">
            <AlertCircle size={32} />
            <h2>Player Not Found</h2>
            <p>{error}</p>
            <button onClick={fetchPlayer} type="button">
              Try Again
            </button>
            <Link to="/teams">Explore Teams</Link>
          </div>
        )}

        {!loading && player && (
          <>
            <section className="player-profile-card">
              <div className="player-profile-image">
                {player.image ? (
                  <img
                    src={player.image}
                    alt={player.name || "Player"}
                    onError={(event) => {
                      event.currentTarget.style.display = "none";
                    }}
                  />
                ) : (
                  <UserRound size={72} />
                )}
              </div>

              <div className="player-profile-info">
                <span className="player-profile-label">
                  PLAYER PROFILE
                </span>

                <h1>{player.fullName || player.name}</h1>

                {player.fullName &&
                  player.name &&
                  player.fullName !== player.name && (
                    <p className="player-short-name">
                      {player.name}
                    </p>
                  )}

                <div className="player-profile-tags">
                  {player.role && (
                    <span>{player.role}</span>
                  )}

                  {player.isCaptain && (
                    <span>Captain</span>
                  )}

                  {player.isWicketkeeper && (
                    <span>Wicketkeeper</span>
                  )}
                </div>

                <div className="player-profile-meta">
                  {player.country && (
                    <span>
                      <MapPin size={16} />
                      {player.country}
                    </span>
                  )}

                  {player.team && (
                    <span>
                      <Shield size={16} />
                      {player.team.name}
                      {player.team.shortName
                        ? ` (${player.team.shortName})`
                        : ""}
                    </span>
                  )}
                </div>
              </div>
            </section>

            <section className="player-details-section">
              <h2>
                <UserRound size={21} />
                Player Information
              </h2>

              <div className="player-details-grid">
                <div className="player-detail-item">
                  <span>Role</span>
                  <strong>{player.role || "Not available"}</strong>
                </div>

                <div className="player-detail-item">
                  <span>Country</span>
                  <strong>{player.country || "Not available"}</strong>
                </div>

                <div className="player-detail-item">
                  <span>Batting Style</span>
                  <strong>
                    {player.battingStyle || "Not available"}
                  </strong>
                </div>

                <div className="player-detail-item">
                  <span>Bowling Style</span>
                  <strong>
                    {player.bowlingStyle || "Not available"}
                  </strong>
                </div>

                <div className="player-detail-item">
                  <span>Date of Birth</span>
                  <strong>
                    <CalendarDays size={15} />
                    {formatDate(player.dateOfBirth)}
                  </strong>
                </div>

                <div className="player-detail-item">
                  <span>Team</span>
                  <strong>
                    {player.team?.shortName || "Not available"}
                  </strong>
                </div>
              </div>
            </section>

            <section className="player-statistics-section">
              <div className="player-section-heading">
                <h2>
                  <Activity size={21} />
                  Career Statistics
                </h2>

                {statisticsVerified && (
                  <span className="player-verified-badge">
                    <Trophy size={15} />
                    Verified
                  </span>
                )}
              </div>

              {!statisticsVerified ? (
                <div className="player-stat-empty">
                  <AlertCircle size={28} />
                  <h3>Verified Statistics Not Available</h3>
                  <p>
                    Verified career statistics have not been added
                    for this player yet.
                  </p>
                </div>
              ) : (
                <>
                  <div className="player-stat-grid">
                    {statItems.map(([label, value]) => (
                      <div
                        className="player-stat-card"
                        key={label}
                      >
                        <span>{label}</span>
                        <strong>{value}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="player-stat-source">
                    <p>
                      Source: {player.statisticsSource}
                    </p>
                    <p>
                      Last verified:{" "}
                      {formatDate(player.statisticsVerifiedAt)}
                    </p>
                  </div>
                </>
              )}
            </section>
          </>
        )}
      </main>

      <Footer />
    </>
  );
}
