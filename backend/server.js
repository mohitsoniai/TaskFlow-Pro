const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");
const helmet = require("helmet");
const mongoSanitize = require("express-mongo-sanitize");
const morgan = require("morgan");
const path = require("path");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");

// Load Environment Variables
require("dotenv").config();

const logger = require("./utils/logger");
const connectDB = require("./config/db");
const routes = require("./routes");
const errorHandler = require("./middleware/error.middleware");
const { apiLimiter } = require("./middleware/rateLimiter.middleware");

// Initialize Express App
const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = new Server(server, {
  cors: {
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST", "PATCH", "DELETE", "PUT", "OPTIONS"],
    credentials: true,
  },
});

app.set("io", io);

// Connect to Database
connectDB();

// Global Middlewares
app.use(helmet({
  crossOriginResourcePolicy: false, // Allow local image access
}));
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:3000",
    methods: ["GET", "POST", "PATCH", "DELETE", "PUT", "OPTIONS"],
    credentials: true,
  })
);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(mongoSanitize());

// HTTP Request Logging via Morgan -> Winston
const morganStream = {
  write: (message) => logger.info(message.trim()),
};
app.use(morgan("combined", { stream: morganStream }));

// Rate Limiter
app.use("/api", apiLimiter); // Apply rate limiter to general api endpoints

// Serve Local Uploaded Files
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// Swagger Documentation Configuration
const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "TaskFlow Pro API",
      version: "1.0.0",
      description: "Enterprise SaaS Task & Project Management API Documentation",
      contact: {
        name: "MOHIT SWARNKAR",
      },
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT || 5000}`,
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: [path.join(__dirname, "./routes/*.js")], // Path to the API docs
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Bind All Routes (at root `/` to match frontend calls)
app.use("/", routes);

// Base Route
app.get("/health", (req, res) => {
  res.status(200).json({ status: "healthy", timestamp: new Date() });
});

// Centralized Error Handler
app.use(errorHandler);

// Socket.io Real-time Handlers
io.on("connection", (socket) => {
  logger.info(`Socket client connected: ${socket.id}`);

  // Join user's personal channel
  socket.on("join", (userId) => {
    socket.join(userId.toString());
    logger.info(`Socket ${socket.id} joined personal room: ${userId}`);
  });

  // Join task comment channel
  socket.on("join-task", (taskId) => {
    socket.join(taskId.toString());
    logger.info(`Socket ${socket.id} joined task room: ${taskId}`);
  });

  // Leave task comment channel
  socket.on("leave-task", (taskId) => {
    socket.leave(taskId.toString());
    logger.info(`Socket ${socket.id} left task room: ${taskId}`);
  });

  socket.on("disconnect", () => {
    logger.info(`Socket client disconnected: ${socket.id}`);
  });
});

// Start Server
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  logger.info(`Server is running in ${process.env.NODE_ENV || "development"} mode on port ${PORT}`);
  logger.info(`Swagger API Documentation available at http://localhost:${PORT}/api-docs`);
});
