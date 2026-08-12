import React, { useState } from "react";
import axios from "axios";

function App() {

  const API_URL = "http://65.0.170.96:5000";

  const [loggedIn, setLoggedIn] = useState(false);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [activePage, setActivePage] =
    useState("dashboard");

  const [responseData, setResponseData] =
    useState(null);

  /* LOGIN */

  const login = async () => {

    try {

      const response =
        await axios.post(
          `${API_URL}/auth/login`,
          {
            username,
            password,
          }
        );

      if (response.data.success) {

        setLoggedIn(true);

      }

    } catch (err) {

      alert("Login Failed");

    }

  };

  /* GET API */

  const callApi = async (url) => {

    try {

      const response =
        await axios.get(
          `${API_URL}${url}`
        );

      setResponseData(response.data);

    } catch (err) {

      alert("API Failed");

    }

  };

  /* POST API */

  const callPostApi = async (
    url,
    body = {}
  ) => {

    try {

      const response =
        await axios.post(
          `${API_URL}${url}`,
          body
        );

      setResponseData(response.data);

    } catch (err) {

      alert("API Failed");

    }

  };

  /* LOGIN PAGE */

  if (!loggedIn) {

    return (

      <div style={styles.loginContainer}>

        <div style={styles.loginBox}>

          <h1 style={styles.title}>
            Digipay Banking
          </h1>

          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) =>
              setUsername(e.target.value)
            }
            style={styles.input}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            style={styles.input}
          />

          <button
            onClick={login}
            style={styles.loginButton}
          >
            Login
          </button>

        </div>

      </div>

    );

  }

  /* MAIN APP */

  return (

    <div style={styles.mainContainer}>

      {/* SIDEBAR */}

      <div style={styles.sidebar}>

        <h2>Digipay</h2>

        <button
          style={styles.menuButton}
          onClick={() =>
            setActivePage("dashboard")
          }
        >
          Dashboard
        </button>

        <button
          style={styles.menuButton}
          onClick={() =>
            setActivePage("auth")
          }
        >
          Auth Module
        </button>

        <button
          style={styles.menuButton}
          onClick={() =>
            setActivePage("account")
          }
        >
          Account Module
        </button>

        <button
          style={styles.menuButton}
          onClick={() =>
            setActivePage("payment")
          }
        >
          Payment Module
        </button>

        <button
          style={styles.menuButton}
          onClick={() =>
            setActivePage("loan")
          }
        >
          Loan Module
        </button>

        <button
          style={styles.menuButton}
          onClick={() =>
            setActivePage("cards")
          }
        >
          Cards Module
        </button>

      </div>

      {/* CONTENT */}

      <div style={styles.content}>

        <h1>
          {activePage.toUpperCase()}
        </h1>

        {/* DASHBOARD */}

        {activePage === "dashboard" && (

          <div>

            <div style={styles.cardGrid}>

              <div style={styles.card}>
                <h3>Total APIs</h3>
                <p>15</p>
              </div>

              <div style={styles.card}>
                <h3>Modules</h3>
                <p>5</p>
              </div>

              <div style={styles.card}>
                <h3>Status</h3>
                <p>Running</p>
              </div>

            </div>

            <h2>
              Banking Observability Demo
            </h2>

            <p>
              Monitor API latency,
              errors, traffic, traces,
              and logs using Grafana,
              Prometheus, Tempo, and Loki.
            </p>

          </div>

        )}

        {/* AUTH */}

        {activePage === "auth" && (

          <div style={styles.section}>

            <button
              style={styles.apiButton}
              onClick={() =>
                callApi("/auth/profile/1")
              }
            >
              Get Profile
            </button>

            <button
              style={styles.apiButton}
              onClick={() =>
                callPostApi("/auth/register")
              }
            >
              Register User
            </button>

          </div>

        )}

        {/* ACCOUNT */}

        {activePage === "account" && (

          <div style={styles.section}>

            <button
              style={styles.apiButton}
              onClick={() =>
                callApi("/account/balance/1")
              }
            >
              Get Balance
            </button>

            <button
              style={styles.apiButton}
              onClick={() =>
                callApi("/account/details/1")
              }
            >
              Account Details
            </button>

            <button
              style={styles.apiButton}
              onClick={() =>
                callApi("/account/statement/1")
              }
            >
              Account Statement
            </button>

          </div>

        )}

        {/* PAYMENT */}

        {activePage === "payment" && (

          <div style={styles.section}>

            <button
              style={styles.apiButton}
              onClick={() =>
                callPostApi(
                  "/payment/transfer",
                  {
                    amount: 1000,
                  }
                )
              }
            >
              Transfer Money
            </button>

            <button
              style={styles.apiButton}
              onClick={() =>
                callApi("/payment/history/1")
              }
            >
              Payment History
            </button>

            <button
              style={styles.apiButton}
              onClick={() =>
                callPostApi("/payment/upi")
              }
            >
              UPI Payment
            </button>

          </div>

        )}

        {/* LOAN */}

        {activePage === "loan" && (

          <div style={styles.section}>

            <button
              style={styles.apiButton}
              onClick={() =>
                callPostApi("/loan/apply")
              }
            >
              Apply Loan
            </button>

            <button
              style={styles.apiButton}
              onClick={() =>
                callApi("/loan/status/1")
              }
            >
              Loan Status
            </button>

          </div>

        )}

        {/* CARDS */}

        {activePage === "cards" && (

          <div style={styles.section}>

            <button
              style={styles.apiButton}
              onClick={() =>
                callApi("/cards/list/1")
              }
            >
              Card List
            </button>

            <button
              style={styles.apiButton}
              onClick={() =>
                callPostApi("/cards/block")
              }
            >
              Block Card
            </button>

          </div>

        )}

        {/* RESPONSE */}

        <div style={styles.responseBox}>

          <h2>API Response</h2>

          <pre>
            {JSON.stringify(
              responseData,
              null,
              2
            )}
          </pre>

        </div>

      </div>

    </div>

  );

}

/* ====================== */
/* STYLES */
/* ====================== */

const styles = {

  loginContainer: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    height: "100vh",
    background: "#f4f6f9",
  },

  loginBox: {
    background: "white",
    padding: "40px",
    borderRadius: "10px",
    boxShadow:
      "0 0 10px rgba(0,0,0,0.1)",
    width: "350px",
    display: "flex",
    flexDirection: "column",
  },

  title: {
    marginBottom: "20px",
    textAlign: "center",
  },

  input: {
    padding: "12px",
    marginBottom: "15px",
    borderRadius: "5px",
    border: "1px solid #ccc",
  },

  loginButton: {
    padding: "12px",
    background: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },

  mainContainer: {
    display: "flex",
    minHeight: "100vh",
    background: "#f4f6f9",
  },

  sidebar: {
    width: "250px",
    background: "#1f2937",
    color: "white",
    padding: "20px",
    display: "flex",
    flexDirection: "column",
  },

  menuButton: {
    marginBottom: "10px",
    padding: "12px",
    border: "none",
    background: "#374151",
    color: "white",
    borderRadius: "5px",
    cursor: "pointer",
    textAlign: "left",
  },

  content: {
    flex: 1,
    padding: "30px",
  },

  cardGrid: {
    display: "flex",
    gap: "20px",
    marginBottom: "30px",
  },

  card: {
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    width: "200px",
    boxShadow:
      "0 0 10px rgba(0,0,0,0.1)",
  },

  section: {
    display: "flex",
    flexWrap: "wrap",
    gap: "15px",
  },

  apiButton: {
    padding: "15px 20px",
    background: "#2563eb",
    color: "white",
    border: "none",
    borderRadius: "5px",
    cursor: "pointer",
  },

  responseBox: {
    marginTop: "40px",
    background: "white",
    padding: "20px",
    borderRadius: "10px",
    boxShadow:
      "0 0 10px rgba(0,0,0,0.1)",
  },

};

export default App;
