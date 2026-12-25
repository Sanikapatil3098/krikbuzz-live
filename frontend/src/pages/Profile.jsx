
import { Navigate, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  LogOut,
  Mail,
  User,
  ShieldCheck,
  LockKeyhole,
  KeyRound,
  ChevronRight
} from "lucide-react";

export default function Profile() {
  const navigate = useNavigate();

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  if (!localStorage.getItem("token") || !user) {
    return <Navigate to="/login" replace />;
  }

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  return (
    <main style={mainStyle}>
      <section style={cardStyle}>

        {/* Back Button */}
        <button
          onClick={() => navigate("/")}
          style={linkStyle}
        >
          <ArrowLeft size={18} />
          Back to Home
        </button>

        {/* Profile Header */}
        <div style={headerStyle}>
          <div style={avatarStyle}>
            <User size={42} />
          </div>

          <h1 style={{ fontSize: "34px", margin: "20px 0 8px" }}>
            {user.name || "Cricket Fan"}
          </h1>

          <p style={subtitleStyle}>
            <ShieldCheck size={16} />
            Krikbuzz Fan Account
          </p>
        </div>

        {/* Personal Information */}
        <h3 style={headingStyle}>Personal Information</h3>

        <div style={fieldStyle}>
          <User color="#a5f34c" size={24} />

          <div style={contentStyle}>
            <small style={labelStyle}>Full Name</small>
            <strong style={valueStyle}>
              {user.name || "Not available"}
            </strong>
          </div>
        </div>

        <div style={fieldStyle}>
          <Mail color="#a5f34c" size={24} />

          <div style={contentStyle}>
            <small style={labelStyle}>Email Address</small>
            <strong style={valueStyle}>
              {user.email || "Not available"}
            </strong>
          </div>
        </div>

        <div style={fieldStyle}>
          <LockKeyhole color="#a5f34c" size={24} />

          <div style={contentStyle}>
            <small style={labelStyle}>Password</small>

            <strong style={valueStyle}>
              {"••••••••••"}
            </strong>

            <small style={helperStyle}>
              Your password is securely protected.
            </small>
          </div>
        </div>

        {/* Security Settings */}
        <h3 style={headingStyle}>Security Settings</h3>

        <button
          onClick={() => navigate("/change-password")}
          style={changePasswordStyle}
        >
          <KeyRound size={22} color="#a5f34c" />

          <div style={{ flex: 1, textAlign: "left" }}>
            <strong style={{ color: "white", display: "block" }}>
              Change Password
            </strong>

            <small style={{ color: "#9ca9bb" }}>
              Update your account password
            </small>
          </div>

          <ChevronRight color="#a5f34c" size={20} />
        </button>

        {/* Logout */}
        <button
          onClick={handleLogout}
          style={buttonStyle}
        >
          <LogOut size={18} />
          Logout
        </button>

      </section>
    </main>
  );
}

// Main Styles

const mainStyle = {
  minHeight: "100vh",
  background: "#080d18",
  color: "white",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  padding: "24px",
  fontFamily: "Inter, sans-serif"
};

const cardStyle = {
  width: "100%",
  maxWidth: "520px",
  background: "#101a2a",
  border: "1px solid #263247",
  borderRadius: "18px",
  padding: "32px",
  boxSizing: "border-box"
};

const linkStyle = {
  background: "none",
  border: "none",
  color: "#a5f34c",
  cursor: "pointer",
  display: "flex",
  gap: "10px",
  alignItems: "center",
  fontSize: "16px",
  fontWeight: "600"
};

const headerStyle = {
  textAlign: "center",
  margin: "38px 0"
};

const avatarStyle = {
  width: "90px",
  height: "90px",
  borderRadius: "50%",
  background: "#263b29",
  color: "#a5f34c",
  display: "grid",
  placeItems: "center",
  margin: "auto"
};

const subtitleStyle = {
  color: "#a5f34c",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "7px",
  fontSize: "16px"
};

const headingStyle = {
  fontSize: "20px",
  margin: "26px 0 16px",
  color: "white"
};

const fieldStyle = {
  display: "flex",
  alignItems: "center",
  gap: "18px",
  padding: "18px",
  background: "#0b1321",
  border: "1px solid #344258",
  borderRadius: "12px",
  marginBottom: "16px",
  minWidth: 0
};

const contentStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "7px",
  flex: 1,
  minWidth: 0
};

const labelStyle = {
  color: "#aab5c5",
  fontSize: "13px"
};

const valueStyle = {
  color: "white",
  fontSize: "15px",
  fontWeight: "600",
  overflowWrap: "anywhere"
};

const helperStyle = {
  color: "#8996a8",
  fontSize: "12px",
  marginTop: "3px"
};

const changePasswordStyle = {
  width: "100%",
  display: "flex",
  alignItems: "center",
  gap: "14px",
  padding: "18px",
  background: "#0b1321",
  border: "1px solid #344258",
  borderRadius: "12px",
  cursor: "pointer",
  marginBottom: "16px",
  boxSizing: "border-box"
};

const buttonStyle = {
  width: "100%",
  padding: "15px",
  marginTop: "16px",
  background: "#a5f34c",
  color: "#101a2a",
  border: "none",
  borderRadius: "10px",
  fontWeight: "bold",
  fontSize: "15px",
  cursor: "pointer",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  gap: "10px"
};
