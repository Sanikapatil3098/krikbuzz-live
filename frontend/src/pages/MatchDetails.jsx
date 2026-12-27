import { useEffect, useMemo, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Activity,
  ArrowLeft,
  RefreshCw,
  MapPin,
  Sparkles
} from "lucide-react";

import Navbar from "../components/Navbar";
import "./MatchDetails.css";


const API_URL = `${
  (import.meta.env.VITE_API_URL || "http://localhost:5000/api")
    .replace(/\/+$/, "")
}/matches`;
function MatchDetails() {
  const { id } = useParams();

  const token = localStorage.getItem("token");

  const headers = {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json"
  };

  // =====================================
  // STATES
  // =====================================

  const [match, setMatch] = useState(null);
  const [balls, setBalls] = useState([]);

  const [activeTab, setActiveTab] = useState("Commentary");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // AI Commentary
  const [aiCommentary, setAiCommentary] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // Ask AI
  const [aiQuestion, setAiQuestion] = useState("");
  const [aiAnswer, setAiAnswer] = useState("");

  // Fan Chat
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState("");

  // =====================================
  // FETCH MATCH DETAILS
  // =====================================

  const fetchMatchDetails = async () => {
    try {
      setError("");

      const matchResponse = await fetch(API_URL);

      if (!matchResponse.ok) {
        throw new Error("Unable to load matches.");
      }

      const matchData = await matchResponse.json();

      const selectedMatch = (matchData.matches || []).find(
        (item) => String(item._id || item.id) === String(id)
      );

      if (!selectedMatch) {
        throw new Error("Match not found.");
      }

      setMatch(selectedMatch);

      const ballsResponse = await fetch(
        `${API_URL}/${encodeURIComponent(id)}/balls?since=0`
      );

      if (!ballsResponse.ok) {
        throw new Error("Unable to load match commentary.");
      }

      const ballsData = await ballsResponse.json();

      setBalls(
        Array.isArray(ballsData.balls)
          ? ballsData.balls
          : []
      );

    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // AI COMMENTARY API
  // =====================================

  const fetchAICommentary = async () => {
    if (!token) {
      setAiCommentary("Please login to use AI Commentary.");
      return;
    }

    try {
      setAiLoading(true);
      setAiCommentary("");

      const response = await fetch(
        `${API_URL}/${encodeURIComponent(id)}/commentary`,
        {
          method: "GET",
          headers
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to load AI commentary."
        );
      }

      setAiCommentary(
        data.commentary || "No AI commentary available."
      );

    } catch (err) {
      setAiCommentary(
        err.message || "Something went wrong."
      );
    } finally {
      setAiLoading(false);
    }
  };

  // =====================================
  // AUTO REFRESH
  // =====================================

  useEffect(() => {
    fetchMatchDetails();

    const interval = setInterval(() => {
      fetchMatchDetails();
    }, 5000);

    return () => clearInterval(interval);
  }, [id]);

  // =====================================
  // CURRENT INNINGS
  // =====================================

  const currentInnings = match?.currentInnings || 1;

  const inningsBalls = useMemo(() => {
    return balls.filter(
      (ball) => ball.innings === currentInnings
    );
  }, [balls, currentInnings]);

  // =====================================
  // SCORE CALCULATION
  // =====================================

  const score = useMemo(() => {
    const runs = inningsBalls.reduce(
      (total, ball) =>
        total + Number(ball.runs?.total || 0),
      0
    );

    const wickets = inningsBalls.filter(
      (ball) => ball.isWicket
    ).length;

    const legalBalls = inningsBalls.filter(
      (ball) => ball.isLegal !== false
    ).length;

    const completedOvers = Math.floor(legalBalls / 6);
    const remainingBalls = legalBalls % 6;

    const runRate = legalBalls
      ? (runs / (legalBalls / 6)).toFixed(2)
      : "0.00";

    return {
      runs,
      wickets,
      legalBalls,
      overs: `${completedOvers}.${remainingBalls}`,
      runRate
    };
  }, [inningsBalls]);

  // =====================================
  // TEAM NAME
  // =====================================

  const getTeamName = (team) => {
    return typeof team === "string"
      ? team
      : team?.name || "TBA";
  };

  // =====================================
  // BALL LABEL
  // =====================================

  const getBallLabel = (ball) => {
    if (ball.isWicket) return "W";

    if (ball.extrasType === "wide") return "Wd";

    if (ball.extrasType === "no-ball") return "Nb";

    return String(ball.runs?.total ?? 0);
  };

  // =====================================
  // BALL DESCRIPTION
  // =====================================

  const getBallDescription = (ball) => {
    if (ball.commentary) {
      return ball.commentary;
    }

    if (ball.isWicket) {
      return `${ball.batter} is out.`;
    }

    if (ball.extrasType === "wide") {
      return "Wide delivery.";
    }

    if (ball.extrasType === "no-ball") {
      return "No ball.";
    }

    return `${ball.batter} scored ${ball.runs?.total ?? 0} run(s).`;
  };

  // =====================================
  // BATTING SUMMARY
  // =====================================

  const battingSummary = useMemo(() => {
    const summary = {};

    inningsBalls.forEach((ball) => {
      const name = ball.batter || "Unknown batter";

      if (!summary[name]) {
        summary[name] = {
          name,
          runs: 0,
          balls: 0,
          fours: 0,
          sixes: 0
        };
      }

      summary[name].runs += Number(
        ball.runs?.batter || 0
      );

      if (ball.extrasType !== "wide") {
        summary[name].balls += 1;
      }

      if (Number(ball.runs?.batter) === 4) {
        summary[name].fours += 1;
      }

      if (Number(ball.runs?.batter) === 6) {
        summary[name].sixes += 1;
      }
    });

    return Object.values(summary);
  }, [inningsBalls]);

  // =====================================
  // LOADING SCREEN
  // =====================================

  if (loading) {
    return (
      <div className="app-shell">
        <Navbar />

        <main className="match-details-page">
          <p className="match-details-message">
            Loading match details...
          </p>
        </main>
      </div>
    );
  }

  // =====================================
  // ERROR SCREEN
  // =====================================

  if (error || !match) {
    return (
      <div className="app-shell">
        <Navbar />

        <main className="match-details-page">
          <div className="match-details-message">
            <Activity size={32} />

            <h2>Unable to load match</h2>

            <p>{error || "Match not found."}</p>

            <button onClick={fetchMatchDetails}>
              <RefreshCw size={16} />
              Try Again
            </button>

            <button onClick={() => window.history.back()}>
              <ArrowLeft size={16} />
              Go Back
            </button>
          </div>
        </main>
      </div>
    );
  }

  const status = String(
    match.status || "upcoming"
  ).toLowerCase();

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="app-shell">
      <Navbar />

      <main className="match-details-page">

        {/* BACK BUTTON */}

        <button
          className="match-back-button"
          onClick={() => window.history.back()}
        >
          <ArrowLeft size={17} />
          Back to Matches
        </button>

        {/* MATCH HEADING */}

        <section className="match-details-heading">
          <div>
            <span className="match-details-eyebrow">
              <Activity size={15} />
              {match.format || "CRICKET"} MATCH
            </span>

            <h1>
              Match <span>Centre</span>
            </h1>

            <p>
              <MapPin size={15} />
              {match.venue || "Venue to be announced"}
            </p>
          </div>

          <button
            className="match-refresh-button"
            onClick={fetchMatchDetails}
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </section>

        {/* SCOREBOARD */}

        <section className="match-scoreboard">

          <div className="match-scoreboard-top">
            <span>
              {match.format || "CRICKET"} â€¢ INNINGS {currentInnings}
            </span>

            <span className={`match-details-status ${status}`}>
              {status}
            </span>
          </div>

          <div className="match-teams">

            <div className="match-team">
              <div className="match-team-icon">
                {getTeamName(match.team1)
                  .slice(0, 3)
                  .toUpperCase()}
              </div>

              <h2>{getTeamName(match.team1)}</h2>
            </div>

            <span className="match-vs">VS</span>

            <div className="match-team">
              <div className="match-team-icon">
                {getTeamName(match.team2)
                  .slice(0, 3)
                  .toUpperCase()}
              </div>

              <h2>{getTeamName(match.team2)}</h2>
            </div>

          </div>

          <div className="match-main-score">
            <strong>
              {score.runs}/{score.wickets}
            </strong>

            <span>Overs {score.overs}</span>
          </div>

          <div className="match-score-stats">

            <div>
              <span>RUN RATE</span>
              <strong>{score.runRate}</strong>
            </div>

            <div>
              <span>LEGAL BALLS</span>
              <strong>{score.legalBalls}</strong>
            </div>

            <div>
              <span>WICKETS</span>
              <strong>{score.wickets}</strong>
            </div>

          </div>

          {status === "live" && balls.length === 0 && (
            <p className="match-no-balls">
              Waiting for the first delivery...
            </p>
          )}

        </section>

        {/* MATCH CONTENT */}

        <section className="match-details-content">

          {/* TABS */}

          <div className="match-tabs">
            {["Commentary", "Scorecard", "Info"].map((tab) => (
              <button
                key={tab}
                className={activeTab === tab ? "active" : ""}
                onClick={() => setActiveTab(tab)}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* COMMENTARY TAB */}

          {activeTab === "Commentary" && (
            <div className="match-tab-panel">

              <h2>Ball by Ball Commentary</h2>

              {/* AI COMMENTARY */}

              <div className="ai-commentary-section">

                <h3>
                  <Sparkles size={18} />
                  AI Match Commentary
                </h3>

                <button
                  onClick={fetchAICommentary}
                  disabled={aiLoading}
                >
                  {aiLoading
                    ? "Generating..."
                    : "Generate AI Commentary"}
                </button>

                {aiLoading && (
                  <p>Generating AI commentary...</p>
                )}

                {aiCommentary && (
                  <p>{aiCommentary}</p>
                )}

              </div>

              {/* BALL COMMENTARY */}

              {inningsBalls.length === 0 ? (
                <div className="match-empty-state">
                  <Activity size={30} />

                  <h3>No deliveries yet</h3>

                  <p>
                    Ball-by-ball commentary will appear here.
                  </p>
                </div>
              ) : (
                <div className="match-commentary-list">

                  {[...inningsBalls].reverse().map((ball) => (
                    <article
                      className="match-commentary-item"
                      key={ball.seq}
                    >
                      <span className="match-ball-number">
                        {ball.over}.{ball.ballInOver}
                      </span>

                      <span
                        className={`match-ball-result ${
                          ball.isWicket ? "wicket" : ""
                        }`}
                      >
                        {getBallLabel(ball)}
                      </span>

                      <div>
                        <strong>
                          {ball.batter || "Batter"}
                        </strong>

                        <p>
                          {getBallDescription(ball)}
                        </p>
                      </div>
                    </article>
                  ))}

                </div>
              )}

            </div>
          )}

          {/* SCORECARD TAB */}

          {activeTab === "Scorecard" && (
            <div className="match-tab-panel">

              <h2>Batting Scorecard</h2>

              {battingSummary.length === 0 ? (
                <div className="match-empty-state">
                  <p>
                    Scorecard will be available after deliveries begin.
                  </p>
                </div>
              ) : (
                <div className="match-table-wrap">

                  <table className="match-score-table">

                    <thead>
                      <tr>
                        <th>Batter</th>
                        <th>R</th>
                        <th>B</th>
                        <th>4s</th>
                        <th>6s</th>
                      </tr>
                    </thead>

                    <tbody>
                      {battingSummary.map((player) => (
                        <tr key={player.name}>
                          <td>{player.name}</td>
                          <td>{player.runs}</td>
                          <td>{player.balls}</td>
                          <td>{player.fours}</td>
                          <td>{player.sixes}</td>
                        </tr>
                      ))}
                    </tbody>

                  </table>

                </div>
              )}

            </div>
          )}

          {/* INFO TAB */}

          {activeTab === "Info" && (
            <div className="match-tab-panel match-info-panel">

              <h2>Match Information</h2>

              <p>
                <span>Team 1</span>
                {getTeamName(match.team1)}
              </p>

              <p>
                <span>Team 2</span>
                {getTeamName(match.team2)}
              </p>

              <p>
                <span>Format</span>
                {match.format || "Not available"}
              </p>

              <p>
                <span>Venue</span>
                {match.venue || "Not available"}
              </p>

              <p>
                <span>Status</span>
                {match.status || "Not available"}
              </p>

            </div>
          )}

        </section>

      </main>
    </div>
  );
}

export default MatchDetails;
