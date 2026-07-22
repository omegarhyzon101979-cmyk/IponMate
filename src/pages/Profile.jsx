import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Profile.css";
import { supabase } from "../lib/supabase";

function Profile() {
  const navigate = useNavigate();

  const [profileImage, setProfileImage] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [age, setAge] = useState("");
  const [address, setAddress] = useState("");

  useEffect(() => {
    setProfileImage(localStorage.getItem("profileImage") || "");
    setName(localStorage.getItem("profileName") || "");
    setEmail(localStorage.getItem("profileEmail") || "");
    setPhone(localStorage.getItem("profilePhone") || "");
    setAge(localStorage.getItem("profileAge") || "");
    setAddress(localStorage.getItem("profileAddress") || "");
  }, []);

  const handleImage = (e) => {
    const file = e.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setProfileImage(reader.result);
    };

    reader.readAsDataURL(file);
  };

  const saveProfile = () => {
    localStorage.setItem("profileImage", profileImage);
    localStorage.setItem("profileName", name);
    localStorage.setItem("profileEmail", email);
    localStorage.setItem("profilePhone", phone);
    localStorage.setItem("profileAge", age);
    localStorage.setItem("profileAddress", address);

    alert("Profile Saved!");
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();

    if (error) {
      alert(error.message);
      return;
    }

    navigate("/");
  };

  const loadProfile = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (error) {
      console.error(error);
      return;
    }

    console.log(data);
  };

  useEffect(() => {
    loadProfile();
  }, []);

  return (
    <div className="profile-page">
      <div className="profile-card">
        {/* Header */}
        <div className="profile-header">
          <div className="profile-avatar">
            {profileImage ? (
              <img src={profileImage} alt="Profile" />
            ) : (
              <div className="avatar">👤</div>
            )}
          </div>

          <h1>My Profile</h1>
          <p>Manage your personal information</p>
        </div>

        {/* Upload Image */}
        <div className="profile-image">
          <label htmlFor="profile-upload" className="upload-btn">
            Change Photo
          </label>

          <input
            id="profile-upload"
            type="file"
            accept="image/*"
            onChange={handleImage}
            hidden
          />
        </div>

        {/* Full Name */}
        <div className="input-group">
          <label>Full Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your full name"
          />
        </div>

        {/* Email */}
        <div className="input-group">
          <label>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
          />
        </div>

        {/* Phone Number */}
        <div className="input-group">
          <label>Phone Number</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Enter your phone number"
          />
        </div>

        {/* Age */}
        <div className="input-group">
          <label>Age</label>
          <input
            type="number"
            value={age}
            onChange={(e) => setAge(e.target.value)}
            placeholder="Enter your age"
          />
        </div>

        {/* Address */}
        <div className="input-group">
          <label>Address</label>
          <textarea
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Enter your address"
            rows="3"
          />
        </div>

        {/* Buttons */}
        <div className="profile-buttons">
          <button className="save-btn" onClick={saveProfile}>
            Save Changes
          </button>

          <button className="back-btn" onClick={() => navigate("/manage")}>
            Back
          </button>

          <button className="logout-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>
    </div>
  );
}

export default Profile;
