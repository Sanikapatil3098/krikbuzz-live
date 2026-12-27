
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import Auth from "./pages/Auth";
import Profile from "./pages/Profile";
import LiveScores from "./pages/LiveScores";
import MatchDetails from "./pages/MatchDetails";
import Teams from "./pages/Teams";
import TeamDetails from "./pages/TeamDetails";
import PlayerProfile from "./pages/PlayerProfile";

import GlobalFanChat from "./components/GlobalFanChat";
import ProtectedRoute from "./components/ProtectedRoute";

function App() {
  return (
    <>
      <Routes>
        {/* Public Routes */}

        <Route path="/" element={<Home />} />

        <Route
          path="/live-scores"
          element={<LiveScores />}
        />

        <Route
          path="/matches/:id"
          element={<MatchDetails />}
        />

        <Route
          path="/teams"
          element={<Teams />}
        />

        <Route
          path="/teams/:shortName"
          element={<TeamDetails />}
        />

        {/* Player Profile */}
        <Route
          path="/players/:id"
          element={<PlayerProfile />}
        />

        {/* Authentication */}
        <Route
          path="/login"
          element={<Auth mode="login" />}
        />

        <Route
          path="/signup"
          element={<Auth mode="signup" />}
        />

        {/* Protected Profile */}
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <Profile />
            </ProtectedRoute>
          }
        />

        {/* Fallback Route */}
        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>

      {/* Global Fan Chat on every page */}
      <GlobalFanChat />
    </>
  );
}

export default App;
