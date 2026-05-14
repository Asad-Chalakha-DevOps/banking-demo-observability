require("./tracing");
const express = require("express");
const mysql = require("mysql2");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());

const db = mysql.createPool({
  host: "65.2.171.198",
  user: "bankuser",
  password: "bankpassword",
  database: "banking_app",
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

function checkDatabaseConnection() {
  db.getConnection((err, connection) => {
    if (err) {
      console.log("Waiting for MySQL...");
      setTimeout(checkDatabaseConnection, 5000);
    } else {
      console.log("Connected to MySQL");
      connection.release();
    }
  });
}

checkDatabaseConnection();

app.get("/", (req, res) => {
  res.send("Banking Backend Running");
});

app.post("/login", (req, res) => {
  const { username, password } = req.body;

  const sql =
    "SELECT * FROM users WHERE username=? AND password=?";

  db.query(sql, [username, password], (err, result) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        message: "Database error",
      });
    }

    if (result.length > 0) {
      res.json({
        success: true,
        message: "Login successful",
        user: result[0],
      });
    } else {
      res.status(401).json({
        success: false,
        message: "Invalid credentials",
      });
    }
  });
});

app.get("/balance/:userId", (req, res) => {
  const userId = req.params.userId;

  const sql =
    "SELECT balance FROM accounts WHERE user_id=?";

  db.query(sql, [userId], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Database error",
      });
    }

    res.json(result[0]);
  });
});

app.post("/transfer", (req, res) => {
  const { sender_id, receiver_name, amount } = req.body;

  const getBalanceQuery =
    "SELECT balance FROM accounts WHERE user_id=?";

  db.query(getBalanceQuery, [sender_id], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Database error",
      });
    }

    const currentBalance = result[0].balance;

    if (currentBalance < amount) {
      return res.status(400).json({
        success: false,
        message: "Insufficient balance",
      });
    }

    const updateBalanceQuery =
      "UPDATE accounts SET balance = balance - ? WHERE user_id=?";

    db.query(
      updateBalanceQuery,
      [amount, sender_id],
      (err) => {
        if (err) {
          return res.status(500).json({
            message: "Balance update failed",
          });
        }

        const transactionQuery =
          "INSERT INTO transactions (sender_id, receiver_name, amount) VALUES (?, ?, ?)";

        db.query(
          transactionQuery,
          [sender_id, receiver_name, amount],
          (err) => {
            if (err) {
              return res.status(500).json({
                message: "Transaction failed",
              });
            }

            res.json({
              success: true,
              message: "Transfer successful",
            });
          }
        );
      }
    );
  });
});

app.get("/transactions/:userId", (req, res) => {
  const userId = req.params.userId;

  const sql =
    "SELECT * FROM transactions WHERE sender_id=? ORDER BY created_at DESC";

  db.query(sql, [userId], (err, result) => {
    if (err) {
      return res.status(500).json({
        message: "Database error",
      });
    }

    res.json(result);
  });
});

app.listen(5000, () => {
  console.log("Server running on port 5000");
});
