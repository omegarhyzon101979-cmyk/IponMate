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

    <h1>My Profile</h1>

    <div className="profile-image">

        {profileImage ? (
            <img src={profileImage} alt="Profile" />
        ) : (
            <div className="avatar">
                👤
            </div>
        )}

        <input
            type="file"
            accept="image/*"
            onChange={handleImage}
        />

    </div>

    <div className="input-group">
        <label>Full Name</label>
        <input
            type="text"
            value={name}
            onChange={(e)=>setName(e.target.value)}
        />
    </div>

    <div className="input-group">
        <label>Email</label>
        <input
            type="email"
            value={email}
            onChange={(e)=>setEmail(e.target.value)}
        />
    </div>

    <div className="input-group">
        <label>Phone Number</label>
        <input
            type="text"
            value={phone}
            onChange={(e)=>setPhone(e.target.value)}
        />
    </div>

    <div className="input-group">
        <label>Age</label>
        <input
            type="number"
            value={age}
            onChange={(e)=>setAge(e.target.value)}
        />
    </div>

    <div className="input-group">
        <label>Address</label>
        <textarea
            value={address}
            onChange={(e)=>setAddress(e.target.value)}
        />
    </div>

    <div className="profile-buttons">

        <button onClick={saveProfile}>
            Save
        </button>

        <button onClick={()=>navigate("/manage")}>
            Back
        </button>

        <button onClick={handleLogout}>
            Logout
        </button>
    </div>
  </div>
</div>
  );
}

export default Profile;