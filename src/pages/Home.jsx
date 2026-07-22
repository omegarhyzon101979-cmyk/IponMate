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
      alert("Please login first.");
      return;
    }

    // Get existing finance row
    const { data: finance, error: fetchError } = await supabase
      .from("finance")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle();

    if (fetchError) {
      console.error("Fetch error:", fetchError);
      alert(fetchError.message);
      return;
    }

    // Calculate new values
    const newMoney = Number(finance?.money || 0) + amount;
    const newBalance = Number(finance?.money || 0) + amount;

    if (finance) {
      //update exisitng row
      const { error: updateError } = await supabase
        .from("finance")
        .update({
          money: newMoney,
          balance: newBalance,
        })
        .eq("user_id", user.id);

      if (updateError) {
        console.error("Update error:", updateError);
        alert(updateError.message);
        return;
      }
    } else {
      // Create new row
      const { error: insertError } = await supabase.from("finance").insert({
        user_id: user.id,
        money: newMoney,
        balance: newBalance,
        total_spent: 0,
        goal: 50000,
      });

      if (insertError) {
        console.error(insertError);
        alert(insertError.message);
        return;
      }
    }

    setMoney(newMoney);
    setBalance(newBalance);

    setDeposit("");
    alert("Money saved successfully!");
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
        console.error(error);
        return;
      }

      if (data) {
        setMoney(Number(data.money) || 0);
        setBalance(Number(data.balance) || 0);
      }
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
          Save Smarter. Reach your financial goals. This app is an expense
          tracker.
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

            <input type="number" value={balance} readOnly />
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

        <button className="btn" onClick={() => navigate("/manage")}>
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
