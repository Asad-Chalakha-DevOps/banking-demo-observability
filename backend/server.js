require("./tracing");

const { trace, context } =
  require("@opentelemetry/api");

const express = require("express");

const mysql = require("mysql2");
const cors = require("cors");
const client = require("prom-client");

const app = express();

app.use(cors());
app.use(express.json());

/* ========================================================= */
/* CONFIG */
/* ========================================================= */

const SERVICE_NAME = "banking-backend";
const MODULE_NAME = "digipay";
const ENVIRONMENT = "production";

/* ========================================================= */
/* PROMETHEUS */
/* ========================================================= */

const register = new client.Registry();

client.collectDefaultMetrics({
  register,
});

const httpRequestDurationMs =
  new client.Histogram({
    name: "http_request_duration_ms",
    help: "Duration of HTTP requests in ms",

    labelNames: [
      "service",
      "module",
      "endpoint_group",
      "method",
      "route",
      "status_code",
      "environment",
    ],

    buckets: [
      50,
      100,
      200,
      500,
      1000,
      2000,
      5000,
    ],
  });

const httpRequestsTotal =
  new client.Counter({
    name: "http_requests_total",
    help: "Total HTTP Requests",

    labelNames: [
      "service",
      "module",
      "endpoint_group",
      "method",
      "route",
      "status_code",
      "environment",
    ],
  });

const errorRequests =
  new client.Counter({
    name: "error_requests_total",
    help: "Total Error Requests",

    labelNames: [
      "service",
      "module",
      "endpoint_group",
      "method",
      "route",
      "status_code",
      "environment",
    ],
  });

register.registerMetric(
  httpRequestDurationMs
);

register.registerMetric(
  httpRequestsTotal
);

register.registerMetric(
  errorRequests
);

/* ========================================================= */
/* MYSQL */
/* ========================================================= */

const db = mysql.createPool({
  host: "mysql",
  user: "bankuser",
  password: "bankpassword",
  database: "banking_app",
});

/* ========================================================= */
/* HELPERS */
/* ========================================================= */

function getEndpointGroup(route) {

  if (!route) return "general";

  const parts = route.split("/");

  return parts[1] || "general";

}

function randomDelay() {

  return Math.floor(
    Math.random() * 2000
  );

}

/* ========================================================= */
/* MONITORING */
/* ========================================================= */

app.use((req, res, next) => {

  const start = Date.now();

  const route =
    req.path || req.originalUrl;

  const endpointGroup =
    getEndpointGroup(route);

  res.on("finish", () => {

    const duration =
      Date.now() - start;

    httpRequestDurationMs
      .labels(
        SERVICE_NAME,
        MODULE_NAME,
        endpointGroup,
        req.method,
        route,
        res.statusCode,
        ENVIRONMENT
      )
      .observe(duration);

    httpRequestsTotal.inc({
      service: SERVICE_NAME,
      module: MODULE_NAME,
      endpoint_group:
        endpointGroup,
      method: req.method,
      route: route,
      status_code:
        res.statusCode,
      environment:
        ENVIRONMENT,
    });

    if (res.statusCode >= 400) {

      errorRequests.inc({
        service: SERVICE_NAME,
        module: MODULE_NAME,
        endpoint_group:
          endpointGroup,
        method: req.method,
        route: route,
        status_code:
          res.statusCode,
        environment:
          ENVIRONMENT,
      });

    }

    const currentSpan =
      trace.getSpan(context.active());

    const traceId =
      currentSpan?.spanContext()?.traceId || "no-trace";

    const spanId =
      currentSpan?.spanContext()?.spanId || "no-span";

    console.log(
      JSON.stringify({
        trace_id: traceId,
        span_id: spanId,
        endpoint_group: endpointGroup,
        method: req.method,
        route: route,
        status_code: res.statusCode,
        duration_ms: duration,
        service: SERVICE_NAME,
        module: MODULE_NAME,
        environment: ENVIRONMENT,
        timestamp: new Date().toISOString(),
      })
    );

  });

  next();

});

/* ========================================================= */
/* HOME */
/* ========================================================= */

app.get("/", (req, res) => {

  res.send(
    "Digipay Backend Running"
  );

});

/* ========================================================= */
/* AUTH */
/* ========================================================= */

app.post("/auth/login", (req, res) => {

  const { username, password } =
    req.body;

  db.query(
    "SELECT * FROM users WHERE username=? AND password=?",
    [username, password],
    (err, result) => {

      if (err) {

        return res
          .status(500)
          .json({
            message:
              "Database error",
          });

      }

      if (result.length > 0) {

        setTimeout(() => {

          res.json({
            success: true,
            message:
              "Login Successful",
          });

        }, randomDelay());

      } else {

        res
          .status(401)
          .json({
            success: false,
            message:
              "Invalid credentials",
          });

      }

    }
  );

});

app.post("/auth/register", (req, res) => {

  setTimeout(() => {

    res.json({
      success: true,
      message:
        "User Registered",
    });

  }, randomDelay());

});

app.get("/auth/profile/:id", (req, res) => {

  setTimeout(() => {

    res.json({
      id: req.params.id,
      name: "Asad",
      role: "Customer",
    });

  }, randomDelay());

});

/* ========================================================= */
/* ACCOUNT */
/* ========================================================= */

app.get(
  "/account/balance/:id",
  (req, res) => {

    db.query(
      "SELECT balance FROM accounts WHERE user_id=?",
      [req.params.id],
      (err, result) => {

        if (err) {

          return res
            .status(500)
            .json({
              message:
                "Database error",
            });

        }

        res.json(
          result[0] || {
            balance: 50000,
          }
        );

      }
    );

  }
);

app.get(
  "/account/details/:id",
  (req, res) => {

    setTimeout(() => {

      res.json({
        name: "Asad",
        branch: "Ahmedabad",
        type: "Savings",
      });

    }, randomDelay());

  }
);

app.get(
  "/account/statement/:id",
  (req, res) => {

    setTimeout(() => {

      res.json([
        {
          amount: 1000,
          type: "credit",
        },
        {
          amount: 500,
          type: "debit",
        },
      ]);

    }, randomDelay());

  }
);

/* ========================================================= */
/* PAYMENT */
/* ========================================================= */

app.post(
  "/payment/transfer",
  (req, res) => {

    setTimeout(() => {

      const randomFailure =
        Math.random() < 0.3;

      if (randomFailure) {

        return res
          .status(500)
          .json({
            success: false,
            message:
              "Payment Failed",
          });

      }

      res.json({
        success: true,
        message:
          "Transfer successful",
      });

    }, randomDelay());

  }
);

app.get(
  "/payment/history/:id",
  (req, res) => {

    setTimeout(() => {

      res.json([
        {
          receiver: "Rahul",
          amount: 500,
        },
        {
          receiver: "Aman",
          amount: 1500,
        },
      ]);

    }, randomDelay());

  }
);

app.post("/payment/upi", (req, res) => {

  setTimeout(() => {

    res.json({
      success: true,
      message:
        "UPI Payment Success",
    });

  }, randomDelay());

});

/* ========================================================= */
/* LOAN */
/* ========================================================= */

app.post("/loan/apply", (req, res) => {

  setTimeout(() => {

    res.json({
      success: true,
      message:
        "Loan Applied Successfully",
    });

  }, randomDelay());

});

app.get("/loan/status/:id", (req, res) => {

  setTimeout(() => {

    res.json({
      status: "Approved",
      amount: 500000,
    });

  }, randomDelay());

});

/* ========================================================= */
/* CARDS */
/* ========================================================= */

app.get("/cards/list/:id", (req, res) => {

  setTimeout(() => {

    res.json([
      {
        card:
          "Visa Platinum",
      },
      {
        card:
          "Mastercard Gold",
      },
    ]);

  }, randomDelay());

});

app.post("/cards/block", (req, res) => {

  setTimeout(() => {

    res.json({
      success: true,
      message:
        "Card Blocked",
    });

  }, randomDelay());

});

/* ========================================================= */
/* METRICS */
/* ========================================================= */

app.get(
  "/metrics",
  async (req, res) => {

    res.set(
      "Content-Type",
      register.contentType
    );

    res.end(
      await register.metrics()
    );

  }
);

/* ========================================================= */
/* START */
/* ========================================================= */

app.listen(5000, () => {

  console.log(
    "Server running on port 5000"
  );

});
