require("dotenv").config();

// External Dependencies
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const { rateLimit } = require("express-rate-limit");

// Internal Dependencies
const connectDB = require("./config/db");
const redisClient = require("./config/redis");

// Routes
const taskRoutes = require("./routes/taskRoutes");
const userRoutes = require("./routes/user.Routes");

// Middleware
const errorMiddleware = require("./middleware/errorMiddlewares");

// App Configuration
const app = express();
const PORT = process.env.PORT || 5000;

// Rate Limiting
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 100,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
  },
});

// Global Middleware
app.use(helmet());

app.use(
  cors({
    origin: process.env.CLIENT_URL || "http://localhost:5173",
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// API Rate Limiting
app.use("/api", apiLimiter);

// API Routes
app.use("/api/tasks", taskRoutes);
app.use("/api/users", userRoutes);

// Health Check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Task Management API is running",
  });
});

// Global Error Handler
app.use(errorMiddleware);

// Server Startup
const startServer = async () => {
  try {
    await connectDB();
    console.log("MongoDB connected successfully");

    await redisClient.connect();
    console.log("Redis connected successfully");

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
