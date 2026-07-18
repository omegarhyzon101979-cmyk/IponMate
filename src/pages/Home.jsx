/// header
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import logo from "../assets/logo.png";
import "../styles/Home.css";

function Home() {
  const navigate = useNavigate();

  const location = useLocation();

  // Deposit input
  const [deposit, setDeposit] = useState("");

  // Saved values
  const [money, setMoney] = useState(0);
  const [balance, setBalance] = useState(0);

  // Save Deposit
  const handleSave = async () => {
  const amount = Number(deposit);

  if (amount <= 0) {
    alert("Please enter a valid amount.");
    return;
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    alert("Please log in.");
    return;
  }

  const { data: finance, error: fetchError } = await supabase
    .from("finance")
    .select("*")
    .eq("user_id", user.id)
    .single();

  if (fetchError) {
    console.error(fetchError);
    return;
  }

  const newMoney = Number(finance.money) + amount;
  const newBalance = Number(finance.balance) + amount;

  const { error } = await supabase
    .from("finance")
    .update({
      money: newMoney,
      balance: newBalance,
    })
    .eq("user_id", user.id);

  if (error) {
    console.error(error);
    alert(error.message);
    return;
  }

  setMoney(newMoney);
  setBalance(newBalance);
  setDeposit("");

  alert("Money added successfully!");
};

/// effect
  useEffect(() => {
  const loadFinance = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("finance")
      .select("*")
      .eq("user_id", user.id)
      .single();

    if (error) {
      // No finance record yet, create one
      if (error.code === "PGRST116") {
        const { error: insertError } = await supabase
          .from("finance")
          .insert({
            user_id: user.id,
            money: 0,
            balance: 0,
          });

        if (insertError) {
          console.error(insertError);
          return;
        }

        setMoney(0);
        setBalance(0);
        return;
      }

      console.error(error);
      return;
    }

    setMoney(data.money || 0);
    setBalance(data.balance || 0);
  };

  loadFinance();
}, [location]);

  return (
    <div className="App">
      <div className="logo-container">
        <img src={logo} alt="IponMate Logo" className="logo" />
        <h1 className="title">IPONMATE</h1>
      </div>

      <div className="card">
        <p className="subtitle">
          Save Smarter. Reach your financial goals.
          This app is an expense tracker.
        </p>

        <div className="form-container">
          <div className="input-group">
            <label>Money</label>

            <input
              type="number"
              placeholder="₱0.00"
              value={deposit}
              onChange={(e) => setDeposit(e.target.value)}
            />
          </div>

          <div className="input-group">
            <label>Ipon</label>

            <input
              type="number"
              value={balance}
              readOnly
            />
          </div>
        </div>
      </div>

      <div className="overview">
        <div className="overview-card">
          <h3>Total Money</h3>
          <h2>₱{money}</h2>
        </div>

        <div className="overview-card">
          <h3>Status</h3>
          <h2>Online.</h2>
        </div>
      </div>

      <div className="btns">
        <button className="btn" onClick={handleSave}>
          Save
        </button>

        <button
          className="btn"
          onClick={() => navigate("/manage")}
        >
          Manage
        </button>
      </div>

      <section className="features">
        <div className="feature-card">
          <h3>Track Savings</h3>
          <p>Keep your savings organized and monitor your progress.</p>
        </div>

        <div className="feature-card">
          <h3>Savings Goals</h3>
          <p>Set financial goals and track your achievement.</p>
        </div>
      </section>
    </div>
  );
}

export default Home;