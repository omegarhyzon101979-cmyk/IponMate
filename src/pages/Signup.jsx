import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";
import logo from "../assets/logo.png";
import "../styles/Login.css";

function Signup() {
  const navigate = useNavigate();

const [fullName, setFullName] = useState("");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);

const handleSignup = async () => {
  if (!fullName || !email || !password) {
    alert("Please fill in all fields.");
    return;
  }

  if (password.length < 6) {
    alert("Password must be at least 6 characters.");
    return;
  }

  setLoading(true);

  const { data, error } = await supabase.auth.signUp({
    email: email.trim().toLowerCase(),
    password,
    options: {
      data: {
        full_name: fullName,
      },
    },
  });

  if (error) {
    console.error("Signup Error:", error);
    setLoading(false);
    alert(error.message);
    return;
  }

  if (data.user) {
    const { error: profileError } = await supabase
      .from("profiles") // Make sure your table is actually named "profiles"
      .insert({
        user_id: data.user.id,
        full_name: fullName,
        email: email.trim().toLowerCase(),
      });

    if (profileError) {
      console.error("Profile Error:", profileError);
    }
  }

  setLoading(false);

  alert("Account created successfully!");
  navigate("/home");
};

  return (
    <div className="auth-page">
      <div className="auth-container signup-layout">

        <div className="auth-logo-side">
          <img
            src={logo}
            alt="IponMate"
            className="floating-logo"
          />

          <h2>IponMate</h2>

          <p>
            Start your savings journey today.
          </p>
        </div>

        <div className="auth-form">

          <h1>Create Account</h1>

          <p>Join IponMate and manage your savings.</p>

          <input
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />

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
            onClick={handleSignup}
            disabled={loading}
          >
            {loading ? "Creating..." : "Create Account"}
          </button>

          <div className="auth-footer">
            Already have an account?

            <Link to="/">
              Login
            </Link>

          </div>

        </div>

      </div>
    </div>
  );
}

export default Signup;