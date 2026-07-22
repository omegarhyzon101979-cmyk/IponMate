import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import "../styles/Manage.css";

function Manage() {
  const navigate = useNavigate();

  // State
  const [money, setMoney] = useState("0");
  const [balance, setBalance] = useState("0");
  const [totalSpent, setTotalSpent] = useState(0);
  const [goal, setGoal] = useState(50000);
  const [progress, setProgress] = useState(0);
  const [showIncomeModal, setShowIncomeModal] = useState(false);
  const [incomeName, setIncomeName] = useState("");
  const [incomeAmount, setIncomeAmount] = useState("");
  const [transactions, setTransactions] = useState([]);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expenseName, setExpenseName] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("Food");
  const [expenseAmount, setExpenseAmount] = useState("");
  const [showGoalModal, setShowGoalModal] = useState(false);
  const [goalName, setGoalName] = useState("");
  const [goalAmount, setGoalAmount] = useState("");
  const [showExportModal, setShowExportModal] = useState(false);
  const [exportType, setExportType] = useState("csv");
  const [goalHistory, setGoalHistory] = useState([]);
  const [completedGoals, setCompletedGoals] = useState([]);
  const [editingGoal, setEditingGoal] = useState(null);

  /// loadData
  const loadData = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("finance")
      .select("money, balance, total_spent, goal")
      .eq("user_id", user.id)
      .single();

    if (error) {
      console.error(error);
      return;
    }

    if (data) {
      setMoney(Number(data.money) || 0);
      setBalance(Number(data.balance) || 0);
      setTotalSpent(Number(data.total_spent) || 0);
      setGoal(Number(data.goal) || 50000);
    }
  };

  // Add Expense function
  const saveExpense = async () => {
    const amount = Number(expenseAmount);

    if (!expenseName || amount <= 0) {
      alert("Please complete all fields.");
      return;
    }

    if (amount > Number(balance)) {
      alert("Not enough balance.");
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Please login first.");
      return;
    }

    const newBalance = Number(balance) - amount;
    const newTotalSpent = Number(totalSpent) + amount;

    const { error: financeError } = await supabase
      .from("finance")
      .update({
        balance: newBalance,
        total_spent: newTotalSpent,
      })
      .eq("user_id", user.id);

    if (financeError) {
      console.error(financeError);
      alert(financeError.message);
      return;
    }

    const { error } = await supabase.from("transactions").insert({
      user_id: user.id,
      type: "Expense",
      name: expenseName,
      category: expenseCategory,
      amount: amount,
    });

    if (error) {
      console.error(error);
      alert(error.message);
      return;
    }

    setBalance(newBalance);
    setTotalSpent(newTotalSpent);

    await loadTransactions();

    setExpenseName("");
    setExpenseCategory("Food");
    setExpenseAmount("");
    setShowExpenseModal(false);

    alert("Expense Added!");
  };

  // Save or Edit Goal
  const saveGoal = async () => {
    const amount = Number(goalAmount);

    if (!goalName || amount <= 0) {
      alert("Please complete all fields.");
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Please login first.");
      return;
    }

    // Edit existing goal
    if (editingGoal) {
      const { error } = await supabase
        .from("goals")
        .update({
          name: goalName,
          amount: amount,
        })
        .eq("id", editingGoal.id)
        .eq("user_id", user.id);

      if (error) {
        console.error(error);
        alert(error.message);
        return;
      }

      setGoalHistory((prev) =>
        prev.map((goal) =>
          goal.id === editingGoal.id
            ? {
                ...goal,
                name: goalName,
                amount: amount,
              }
            : goal,
        ),
      );

      alert("Goal Updated!");
    }

    // Create new goal
    else {
      const { data, error } = await supabase
        .from("goals")
        .insert({
          user_id: user.id,
          name: goalName,
          amount: amount,
        })
        .select()
        .single();

      if (error) {
        console.error(error);
        alert(error.message);
        return;
      }

      setGoalHistory((prev) => [data, ...prev]);

      alert("Goal Saved!");
    }

    setGoal(amount);
    setGoalName("");
    setGoalAmount("");
    setEditingGoal(null);
    setShowGoalModal(false);
  };

  // loadtransactions
  const loadTransactions = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("transactions")
      .select("*")
      .eq("user_id", user.id)
      .order("id", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setTransactions(data || []);
  };

  useEffect(() => {
    if (goal > 0) {
      setProgress(Math.min((Number(balance) / Number(goal)) * 100, 100));
    } else {
      setProgress(0);
    }
  }, [balance, goal]);

  const saveIncome = async () => {
    const amount = Number(incomeAmount);

    if (!incomeName || amount <= 0) {
      alert("Please complete all fields.");
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Please login first.");
      return;
    }

    const newMoney = Number(money) + amount;
    const newBalance = Number(balance) + amount;

    const { error: financeError } = await supabase
      .from("finance")
      .update({
        money: newMoney,
        balance: newBalance,
      })
      .eq("user_id", user.id);

    if (financeError) {
      console.error(financeError);
      alert(financeError.message);
      return;
    }

    const { error } = await supabase.from("transactions").insert({
      user_id: user.id,
      type: "Income",
      name: incomeName,
      category: null,
      amount: amount,
    });

    if (error) {
      console.error(error);
      alert(error.message);
      return;
    }

    setMoney(newMoney);
    setBalance(newBalance);

    await loadTransactions();

    setIncomeName("");
    setIncomeAmount("");
    setShowIncomeModal(false);

    alert("Income Added!");
  };

  const handleExport = () => {
    if (transactions.length === 0) {
      alert("No transactions to export.");
      return;
    }

    if (exportType === "json") {
      const blob = new Blob([JSON.stringify(transactions, null, 2)], {
        type: "application/json",
      });

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "IponMate_Transactions.json";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);
    } else {
      let csv = "Date,Type,Category,Name,Amount\n";

      transactions.forEach((transaction) => {
        csv += `${transaction.date},${transaction.type},${transaction.category || ""},${transaction.name},${transaction.amount}\n`;
      });

      const blob = new Blob([csv], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = "IponMate_Transactions.csv";

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);
    }

    setShowExportModal(false);

    alert("Export Successful!");
  };

  // find the goal
  const completeGoals = async (id) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      alert("Please login first.");
      return;
    }

    const goal = goalHistory.find((goal) => goal.id === id);

    if (!goal) {
      alert("Goal not found.");
      return;
    }

    const completedDate = new Date().toISOString();

    // Save to completed goals
    const { error: completedError } = await supabase
      .from("completed_goals")
      .insert({
        user_id: user.id,
        name: goal.name,
        amount: goal.amount,
        completed_date: completedDate,
      });

    if (completedError) {
      console.error("Completed goal error:", completedError);
      alert(completedError.message);
      return;
    }

    // Remove from active goals
    const { error: deleteError } = await supabase
      .from("goals")
      .delete()
      .eq("id", id)
      .eq("user_id", user.id);

    if (deleteError) {
      console.error("Delete goal error:", deleteError);
      alert(deleteError.message);
      return;
    }

    // Update UI
    setGoalHistory((prev) => prev.filter((item) => item.id !== id));

    setCompletedGoals((prev) => [
      {
        ...goal,
        completed_date: completedDate,
      },
      ...prev,
    ]);

    alert("Goal Completed!");
  };

  const editGoal = (goal) => {
    setEditingGoal(goal);
    setGoalName(goal.name);
    setGoalAmount(goal.amount);
    setShowGoalModal(true);
  };

  /// load goals
  const loadGoals = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("goals")
      .select("*")
      .eq("user_id", user.id)
      .order("id", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setGoalHistory(data || []);
  };

  const loadCompletedGoals = async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return;

    const { data, error } = await supabase
      .from("completed_goals")
      .select("*")
      .eq("user_id", user.id)
      .order("id", { ascending: false });

    if (error) {
      console.error(error);
      return;
    }

    setCompletedGoals(data || []);
  };

  // Load saved data (runs once)
  useEffect(() => {
    loadData();
    loadTransactions();
    loadGoals();
    loadCompletedGoals();
  }, []);

  return (
    <div className="manage-page">
      {/* Header */}
      <header className="manage-header">
        <div>
          <h1>Ipon Mate</h1>
          <p>Manage your savings and expenses</p>
        </div>

        <button className="profile-btn" onClick={() => navigate("/profile")}>
          Profile
        </button>
      </header>

      {/* Dashboard Cards */}
      <section className="dashboard-cards">
        <div className="card balance-card">
          <h3>Current Balance</h3>
          <h1>₱{balance}</h1>
          <span>Available Balance</span>
        </div>

        <div className="card">
          <h3>Total Ipon</h3>
          <h2>₱{money}</h2>
          <span>Lifetime Savings</span>
        </div>

        <div className="card">
          <h3>Total Spent</h3>
          <h2>₱{totalSpent}</h2>
          <span>Total Expenses</span>
        </div>

        <div className="card">
          <h3>Savings Goal</h3>
          <h2>{progress.toFixed(0)}%</h2>

          <div className="progress">
            <div
              className="progress-fill"
              style={{ width: `${progress}%` }}
            ></div>
          </div>

          <span>
            ₱{Number(balance).toLocaleString()} / ₱
            {Number(goal).toLocaleString()}
          </span>
        </div>
      </section>

      {/* Quick Actions */}
      <section className="quick-actions">
        <button
          className="action-btn income"
          onClick={() => setShowIncomeModal(true)}
        >
          Add Income
        </button>

        <button
          className="action-btn expense"
          onClick={() => setShowExpenseModal(true)}
        >
          Add Expense
        </button>

        <button
          className="action-btn goal"
          onClick={() => setShowGoalModal(true)}
        >
          Set Goal
        </button>

        <button
          className="action-btn export"
          onClick={() => setShowExportModal(true)}
        >
          Export
        </button>
      </section>

      {showIncomeModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Add Income</h2>

            <div className="input-group">
              <label>Income Name</label>

              <input
                type="text"
                placeholder="Salary, Allowance..."
                value={incomeName}
                onChange={(e) => setIncomeName(e.target.value)}
              />
            </div>

            <div className="input-group">
              <label>Amount</label>

              <input
                type="number"
                placeholder="₱0.00"
                value={incomeAmount}
                onChange={(e) => setIncomeAmount(e.target.value)}
              />
            </div>

            <div className="modal-buttons">
              <button
                className="cancel-btn"
                onClick={() => setShowIncomeModal(false)}
              >
                Cancel
              </button>

              <button className="save-btn" onClick={saveIncome}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {transactions.length === 0 ? (
        <p>No transactions yet.</p>
      ) : (
        transactions.map((item) => (
          <div className="transaction-card" key={item.id}>
            <div>
              <h4>{item.name}</h4>

              <small>{item.date}</small>
            </div>

            <div>
              {item.type === "Income" ? (
                <span className="income-text">+₱{item.amount}</span>
              ) : (
                <span className="expense-text">-₱{item.amount}</span>
              )}
            </div>
          </div>
        ))
      )}
      {showExpenseModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Add Expense</h2>

            <div className="input-group">
              <label>Expense Name</label>

              <input
                type="text"
                value={expenseName}
                onChange={(e) => setExpenseName(e.target.value)}
                placeholder="Lunch"
              />
            </div>

            <div className="input-group">
              <label>Category</label>

              <select
                value={expenseCategory}
                onChange={(e) => setExpenseCategory(e.target.value)}
              >
                <option>Food</option>
                <option>Transportation</option>
                <option>Entertainment</option>
                <option>Bills</option>
                <option>Shopping</option>
                <option>Education</option>
                <option>Other</option>
              </select>
            </div>

            <div className="input-group">
              <label>Amount</label>

              <input
                type="number"
                value={expenseAmount}
                onChange={(e) => setExpenseAmount(e.target.value)}
                placeholder="₱0.00"
              />
            </div>

            <div className="modal-buttons">
              <button
                className="cancel-btn"
                onClick={() => setShowExpenseModal(false)}
              >
                Cancel
              </button>

              <button className="save-btn" onClick={saveExpense}>
                Save
              </button>
            </div>
          </div>
        </div>
      )}

      {showGoalModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Set Savings Goal</h2>

            <div className="input-group">
              <label>Goal Name</label>

              <input
                type="text"
                value={goalName}
                onChange={(e) => setGoalName(e.target.value)}
                placeholder="Emergency Fund"
              />
            </div>

            <div className="input-group">
              <label>Goal Amount</label>

              <input
                type="number"
                value={goalAmount}
                onChange={(e) => setGoalAmount(e.target.value)}
                placeholder="₱50000"
              />
            </div>

            <div className="modal-buttons">
              <button
                className="cancel-btn"
                onClick={() => setShowGoalModal(false)}
              >
                Cancel
              </button>

              <button className="save-btn" onClick={saveGoal}>
                Save Goal
              </button>
            </div>
          </div>
        </div>
      )}

      {showExportModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Export Transactions</h2>

            <label>
              <input
                type="radio"
                checked={exportType === "csv"}
                onChange={() => setExportType("csv")}
              />
              CSV
            </label>

            <label>
              <input
                type="radio"
                checked={exportType === "json"}
                onChange={() => setExportType("json")}
              />
              JSON
            </label>

            <div className="modal-buttons">
              <button
                className="cancel-btn"
                onClick={() => setShowExportModal(false)}
              >
                Cancel
              </button>

              <button className="save-btn" onClick={handleExport}>
                Export
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="coming-soon">
        <h2>Goal History</h2>

        {goalHistory.length === 0 ? (
          <p>No goals created yet.</p>
        ) : (
          goalHistory.map((goal) => (
            <div className="goal-card" key={goal.id}>
              <div>
                <h3>{goal.name}</h3>
                <small>{goal.date}</small>
              </div>

              <div className="goal-amount">
                ₱{Number(goal.amount).toLocaleString()}
              </div>

              <div className="goal-actions">
                <button className="edit-btn" onClick={() => editGoal(goal)}>
                  Edit
                </button>

                <button
                  className="complete-btn"
                  onClick={() => completeGoals(goal.id)}
                >
                  Complete
                </button>
              </div>
            </div>
          ))
        )}

        <h2>Completed Goals</h2>

        {completedGoals.length === 0 ? (
          <p>No completed goals.</p>
        ) : (
          completedGoals.map((goal) => (
            <div className="goal-card completed" key={goal.id}>
              <div>
                <h3>{goal.name}</h3>
                <p>₱{Number(goal.amount).toLocaleString()}</p>
                <small>Completed: {goal.completedDate}</small>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}

export default Manage;
