import React, { useState, useEffect } from "react";
import axios from "axios";

function App() {
  const [loggedIn, setLoggedIn] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [balance, setBalance] = useState(0);

  const [receiver, setReceiver] = useState("");
  const [amount, setAmount] = useState("");

  const [transactions, setTransactions] = useState([]);
  const API_URL = "http://65.2.171.198:30080";

  const login = async () => {
    try {
      const response = await axios.post(`${API_URL}/login`, {
        username,
        password,
      });

      if (response.data.success) {
        setLoggedIn(true);
        getBalance();
        getTransactions();
      }
    } catch (error) {
      alert("Login Failed");
    }
  };

  const getBalance = async () => {
    const response = await axios.get(
      `${API_URL}/balance/1`
    );

    setBalance(response.data.balance);
  };

  const transferMoney = async () => {
    try {
      await axios.post(`${API_URL}/transfer`, {
        sender_id: 1,
        receiver_name: receiver,
        amount: parseFloat(amount),
      });

      alert("Transfer Successful");

      getBalance();
      getTransactions();
    } catch (error) {
      alert("Transfer Failed");
    }
  };

  const getTransactions = async () => {
    const response = await axios.get(
      `${API_URL}/transactions/1`
    );

    setTransactions(response.data);
  };

  if (!loggedIn) {
    return (
      <div style={{ padding: "50px" }}>
        <h1>Bank Login</h1>

        <input
          placeholder="Username"
          onChange={(e) => setUsername(e.target.value)}
        />

        <br />
        <br />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <br />
        <br />

        <button onClick={login}>Login</button>
      </div>
    );
  }

  return (
    <div style={{ padding: "50px" }}>
      <h1>Bank Dashboard</h1>

      <h2>Balance: ₹{balance}</h2>

      <hr />

      <h3>Transfer Money</h3>

      <input
        placeholder="Receiver Name"
        onChange={(e) => setReceiver(e.target.value)}
      />

      <br />
      <br />

      <input
        placeholder="Amount"
        onChange={(e) => setAmount(e.target.value)}
      />

      <br />
      <br />

      <button onClick={transferMoney}>
        Send Money
      </button>

      <hr />

      <h3>Transaction History</h3>

      {transactions.map((txn) => (
        <div key={txn.id}>
          <p>
            Sent ₹{txn.amount} to {txn.receiver_name}
          </p>
        </div>
      ))}
    </div>
  );
}

export default App;
