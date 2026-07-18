import React, { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
import { useNavigate } from "react-router-dom";
import "../styles/Manage.css";

export default function Manage() {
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
const [showExpenseModal, setShowExpenseModal]= useState(false);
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
  const { data, error } = await supabase
    .from("finance")
    .select("*")
    .single();

  if (error) {
    console.log(error);
    return;
  }

  if (data) {
    setMoney(data.money || 0);
    setBalance(data.balance || 0);
    setTotalSpent(data.totalSpent || 0);
    setGoal(data.goal || 50000);

    setTransactions(data.transactions || []);
    setCompletedGoals(data.completedGoals || []);
  }
};

// Add Expense function
const saveExpense =  async () => {

  const amount = Number(expenseAmount);

  if (!expenseName || amount <= 0) {
    alert("Please complete all fields.");
    return;
  }

  if (amount > Number(balance)) {
    alert("Not enough balance.");
    return;
  }

  const newBalance = Number(balance) - amount;
  const newTotalSpent = Number(totalSpent) + amount;

  // update finance
  const {error: financeError} = await supabase
  .from("finance")
  .update({
    balance: newBalance,
    totalSpent: newTotalSpent
  })
  .eq("id", 1);

  if(financeError) {
    console.error(financeError);
    alert(financeError.message);
    return;
  }

  // insert transaction
  const {error: transactionError} = await supabase
  .from("transactions")
  .insert({
    type: "Expense",
    name: expenseName,
    category: expenseCategory,
    amount: amount,
    date:new Date().toISOString(),
  });

  if(transactionError) {
    console.error(transactionError);
    alert(transactionError.message);
    return;
  }

  setBalance(newBalance);
  setTotalSpent(newTotalSpent);

  await loadTransactions();

  setExpenseName("");
  setExpenseAmount("");
  setShowExpenseModal(false);

  alert("Expense Added!");
};

// Save or Edit Goal
const saveGoal =  async () => {

  const amount = Number(goalAmount);

  if (!goalName || amount <= 0) {
    alert("Please complete all fields.");
    return;
  }

  const isEditing = editingGoal !== null;

  // editing existing goal
  if (isEditing) {
    const { error } = await supabase
    .from("goals")
    .update({
      name: goalName,
      amount: amount,
    })
    .eq("id", editingGoal.id);

    if (error) {
      console.error(error);
      alert(error.message);
      return;
    }

     const updatedGoals = goalHistory.map((goal) =>
      goal.id === editingGoal.id
        ? {
            ...goal,
            name: goalName,
            amount: amount,
          }
        : goal
    );

    setGoalHistory(updatedGoals);
    
    setGoal(amount);

    alert("Goal Updated!");

  }

  // create new goal
  else {
    const { data, error } = await supabase
    .from("goals")
    .insert({
      name: goalName,
      amount: amount,
      date: new Date().toISOString(),
    })
    .select()
    .single();

    if (error) {
      console.error(error);
      alert(error.message);
      return;
    }

    const updatedGoals = [
      data,
      ...goalHistory
    ];

    setGoalHistory(updatedGoals);

    setGoal(amount);

    alert("Goal Saved!");
  }
};

// loadtransactions
const loadTransactions = async () => {

  const { data, error } = await supabase
  .from("transactions")
  .select("*")
  .order("date", { ascending: false});

  if (error) {
    console.error("Transaction load error:", error);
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

  // Validate input
  if (!incomeName || amount <= 0) {
    alert("Please complete all fields.");
    return;
  }

  // Update money and balance
  const newMoney = Number(money) + amount;
  const newBalance = Number(balance) + amount;

  // Update finance table
  const { error: financeError } = await supabase
  .from("finance")
  .update({
    money: newMoney,
    balance: newBalance,
  })
  .eq("id", 1)

  if (financeError) {
    console.error(financeError);
    alert(financeError.message)
    return;
  }

  // Save Transaction
  const { error: transactionError } = await supabase
  .from("transactions")
  .insert({
    type: "Income",
    name: incomeName,
    amount: amount,
    category: null,
    date: new Date().toISOString(),
  });

  if (transactionError) {
    console.error(transactionError);
    alert(transactionError.message);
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
    const blob = new Blob(
      [JSON.stringify(transactions, null, 2)],
      {
        type: "application/json",
      }
    );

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

const completeGoals = async (id) => {

  // find the goal
  const goal = goalHistory.find(
    (goal) => goal.id === id
  );

  if (!goal) {
    alert("Goal not found.")
    return;
  }

  const { error: completedError } = await supabase
  .from("completed_goals")
  .insert({
    name: goal.name,
    amount: goal.amount,
    completed_date: new Date().toISOString(),
  });

  if (completedError) {
    console.error("Compledted goal error:",completedError);
    alert(completedError.message);
    return;
  }

  const {error: deleteError} = await supabase
  .from("goals")
  .delete()
  .eq("id", id);

  if (deleteError) {
    console.error("Delete goal error:",deleteError);
    alert(deleteError.message);
    return;
  }

  // Update React State
  const updateHistory = goalHistory.filter(
    (goal) => goal.id !== id
  );

  const updatedCompletedGoals = [
  {
    ...goal,
    completed_date: new Date().toISOString(),
  },
  ...completedGoals,
];

  setGoalHistory(updateHistory);
  setCompletedGoals(updatedCompletedGoals);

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

  const { data, error } = await supabase
    .from("goals")
    .select("*")
    .order("id", { ascending: false });


  if (error) {
    console.error(error);
    return;
  }


  setGoalHistory(data || []);

};

const loadCompletedGoals = async () => {

  const { data, error } = await supabase
    .from("completed_goals")
    .select("*")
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

        <button 
        className="profile-btn"
        onClick={() => navigate("/profile")}
        >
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
          <h3>Total Saved</h3>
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
             ₱{Number(balance).toLocaleString()} / ₱{Number(goal).toLocaleString()}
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

        <button
          className="save-btn"
          onClick={saveIncome}
        >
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

    <div
      className="transaction-card"
      key={item.id}
    >

      <div>

        <h4>{item.name}</h4>

        <small>{item.date}</small>

      </div>

      <div>

        {item.type === "Income" ? (

          <span className="income-text">
            +₱{item.amount}
          </span>

        ) : (

          <span className="expense-text">
            -₱{item.amount}
          </span>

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
                onChange={(e)=>setExpenseName(e.target.value)}
                placeholder="Lunch"
            />
        </div>

        <div className="input-group">
            <label>Category</label>

            <select
                value={expenseCategory}
                onChange={(e)=>setExpenseCategory(e.target.value)}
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
                onChange={(e)=>setExpenseAmount(e.target.value)}
                placeholder="₱0.00"
            />
        </div>

        <div className="modal-buttons">

            <button
                className="cancel-btn"
                onClick={()=>setShowExpenseModal(false)}
            >
                Cancel
            </button>

            <button
                className="save-btn"
                onClick={saveExpense}
            >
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
onChange={(e)=>setGoalName(e.target.value)}
placeholder="Emergency Fund"
/>

</div>

<div className="input-group">

<label>Goal Amount</label>

<input
type="number"
value={goalAmount}
onChange={(e)=>setGoalAmount(e.target.value)}
placeholder="₱50000"
/>

</div>

<div className="modal-buttons">

<button
className="cancel-btn"
onClick={()=>setShowGoalModal(false)}
>
Cancel
</button>

<button
className="save-btn"
onClick={saveGoal}
>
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
checked={exportType==="csv"}
onChange={()=>setExportType("csv")}
/>
CSV
</label>

<label>

<input
type="radio"
checked={exportType==="json"}
onChange={()=>setExportType("json")}
/>
JSON
</label>

<div className="modal-buttons">

<button
className="cancel-btn"
onClick={()=>setShowExportModal(false)}
>
Cancel
</button>

<button
className="save-btn"
onClick={handleExport}
>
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

          <button
            className="edit-btn"
            onClick={() => editGoal(goal)}
          >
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