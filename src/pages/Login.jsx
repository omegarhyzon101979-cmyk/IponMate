import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import logo from "../assets/logo.png";
import "../styles/Login.css";

function Login() {
  const navigate = useNavigate();

const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);

const handleLogin = async () => {
  if (!email || !password) {
    alert("Please enter your email and password.");
    return;
  }

  setLoading(true);

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });

  setLoading(false);

  if (error) {
    console.error("Login Error:", error);
    alert(error.message);
    return;
  }

  console.log("Logged in:", data.user);

  navigate("/home");
};
  return (
    <div className="auth-page">

      <div className="auth-container login-layout">

        <div className="auth-form">

          <h1>Welcome Back</h1>

          <p>Login to continue using IponMate.</p>

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button
            className="auth-btn"
            onClick={handleLogin}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Login"}
          </button>

          <div className="auth-footer">
            Don't have an account?

            <Link to="/signup">
              Sign Up
            </Link>

          </div>

        </div>

        <div className="auth-logo-side">

          <img
            src={logo}
            alt="IponMate"
            className="floating-logo"
          />

          <h2>IponMate</h2>

          <p>
            Smart Savings. Smart Future.
          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;