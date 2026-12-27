
import { useState } from "react";
import {
  Activity,
  ArrowRight,
  Bell,
  CalendarDays,
  ChevronRight,
  CircleDot,
  Clock3,
  Flame,
  Menu,
  Search,
  ShieldCheck,
  Trophy,
  Users,
  X,
} from "lucide-react";

import "../App.css";
import Navbar from "../components/Navbar";
import useAuth from "../hooks/useAuth";

const matches = [
  {
    id: 1,
    status: "LIVE",
    format: "T20 INTERNATIONAL",
    team1: "IND",
    team2: "AUS",
    score1: "186/4",
    overs1: "18.2",
    score2: "142/6",
    overs2: "16.0",
    venue: "Mumbai, Wankhede Stadium",
    result: "India need 45 runs from 10 balls",
    live: true,
  },
  {
    id: 2,
    status: "LIVE",
    format: "ODI INTERNATIONAL",
    team1: "ENG",
    team2: "SA",
    score1: "267/7",
    overs1: "48.0",
    score2: "0/0",
    overs2: "Yet to bat",
    venue: "Lord's, London",
    result: "England innings in progress",
    live: true,
  },
  {
    id: 3,
    status: "UPCOMING",
    format: "T20 LEAGUE",
    team1: "CSK",
    team2: "MI",
    score1: "VS",
    score2: "",
    overs1: "Tomorrow",
    overs2: "7:30 PM",
    venue: "Chennai, India",
    result: "Match starts tomorrow",
    live: false,
  },
];

function Home() {
  const { user, isAuthenticated } = useAuth();

  const [activeTab, setActiveTab] = useState("All Matches");
  const [search, setSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  const filteredMatches = matches.filter((match) => {
    const matchesTab =
      activeTab === "All Matches" ||
      (activeTab === "Live" && match.live) ||
      (activeTab === "Upcoming" && !match.live);

    const matchesSearch =
      `${match.team1} ${match.team2} ${match.format}`
        .toLowerCase()
        .includes(search.toLowerCase());

    return matchesTab && matchesSearch;
  });

  return (
    <div className="app-shell">
      <Navbar />

      <main id="home">
        <section className="hero-section">
          <div className="hero-content">
            <div className="hero-label">
              <span className="live-dot" />
              THE GAME NEVER STOPS
            </div>

            <h1>
              Every Ball.
              <br />
              Every <span>Moment.</span>
              <br />
              Every Match.
            </h1>

            <p>
              Your ultimate destination for live cricket scores,
              match insights and everything cricket.
            </p>

            <a href="#live-scores" className="hero-btn">
              Explore Live Scores <ArrowRight size={18} />
            </a>
          </div>

          <div className="hero-graphic" aria-hidden="true">
            <div className="graphic-circle circle-one" />
            <div className="graphic-circle circle-two" />

            <div className="graphic-ball">
              <CircleDot size={104} strokeWidth={0.8} />
            </div>

            <div className="graphic-caption">
              <Flame size={17} /> FEEL THE GAME
            </div>

            <div className="graphic-score">
              <span>LIVE CRICKET</span>
              <strong>
                01 <small>/ 24</small>
              </strong>
              <span>MATCH CENTRE</span>
            </div>
          </div>
        </section>

        <section className="stats-strip">
          <div>
            <Activity />
            <span>
              <strong>LIVE</strong>
              <small>Match coverage</small>
            </span>
          </div>

          <div>
            <Trophy />
            <span>
              <strong>ALL FORMATS</strong>
              <small>Test · ODI · T20</small>
            </span>
          </div>

          <div>
            <Users />
            <span>
              <strong>FAN ZONE</strong>
              <small>Cricket community</small>
            </span>
          </div>

          <div>
            <ShieldCheck />
            <span>
              <strong>REAL TIME</strong>
              <small>Instant updates</small>
            </span>
          </div>
        </section>

        <section className="matches-section" id="live-scores">
          <div className="section-heading">
            <div>
              <div className="section-eyebrow">
                <span className="live-dot" /> MATCH CENTRE
              </div>

              <h2>
                Cricket <span>Central</span>
              </h2>

              <p>Follow every game, wherever you are.</p>
            </div>

            <button className="view-all">
              View all matches <ArrowRight size={16} />
            </button>
          </div>

          <div className="match-toolbar">
            <div className="match-tabs">
              {["All Matches", "Live", "Upcoming"].map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={
                    activeTab === tab ? "tab-active" : ""
                  }
                >
                  {tab}
                  {tab === "Live" && (
                    <span className="tab-dot" />
                  )}
                </button>
              ))}
            </div>

            <label className="search-box">
              <Search size={17} />

              <input
                type="search"
                placeholder="Search teams..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </label>
          </div>

          <div className="matches-grid">
            {filteredMatches.map((match) => (
              <article className="match-card" key={match.id}>
                <div className="card-top">
                  <span className="format-label">
                    {match.format}
                  </span>

                  <span
                    className={
                      match.live
                        ? "status-live"
                        : "status-upcoming"
                    }
                  >
                    {match.live && (
                      <span className="live-dot" />
                    )}
                    {match.status}
                  </span>
                </div>

                <div className="teams-row">
                  <div className="team">
                    <div
                      className={`team-logo ${match.team1.toLowerCase()}`}
                    >
                      {match.team1.slice(0, 1)}
                    </div>

                    <strong>{match.team1}</strong>

                    <span>
                      {match.live ? match.score1 : "—"}
                    </span>

                    <small>{match.overs1}</small>
                  </div>

                  <div className="versus">VS</div>

                  <div className="team">
                    <div
                      className={`team-logo ${match.team2.toLowerCase()}`}
                    >
                      {match.team2
                        ? match.team2.slice(0, 1)
                        : "?"}
                    </div>

                    <strong>{match.team2}</strong>

                    <span>
                      {match.live ? match.score2 : "—"}
                    </span>

                    <small>{match.overs2}</small>
                  </div>
                </div>

                <div className="match-result">
                  {match.live ? (
                    <Activity size={15} />
                  ) : (
                    <Clock3 size={15} />
                  )}

                  {match.result}
                </div>

                <div className="card-footer">
                  <span>
                    <CalendarDays size={14} />
                    {match.venue}
                  </span>

                  <button
                    aria-label={`View ${match.team1} versus ${match.team2}`}
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
              </article>
            ))}

            {filteredMatches.length === 0 && (
              <p className="empty-state">
                No matching matches found.
              </p>
            )}
          </div>
        </section>

        <section className="bottom-banner">
          <div>
            <span>MORE THAN JUST CRICKET</span>
            <h2>Stay connected to the game.</h2>
            <p>
              Scores, insights and cricket action in one place.
            </p>
          </div>

          <ArrowRight size={30} />
        </section>
      </main>

      <footer>
        <a href="#home" className="footer-brand">
          KRiK<span>BUZZ</span>
        </a>

        <p>Made for cricket fans. © 2026 Krikbuzz Live.</p>
      </footer>
    </div>
  );
}

export default Home;
