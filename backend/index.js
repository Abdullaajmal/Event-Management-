const express = require("express");
const cors = require("cors");
const morgan = require("morgan");
const dotenv = require("dotenv");
const http = require("http");
const { connectDB } = require("./src/config/db");
const swaggerUi = require("swagger-ui-express");
const { swaggerSpec } = require("./src/config/swagger");

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = require("socket.io")(server, { cors: { origin: "*" } });

// Core middleware
app.use(cors());
app.use(express.json());
app.use(morgan("dev"));

// Health check
app.get("/", (req, res) => {
    res.json({ status: "ok", service: "event-management-api" });
});

// API routes
app.use("/api/auth", require("./src/routes/auth.routes"));
app.use("/api/events", require("./src/routes/event.routes"));
app.use("/api/bookings", require("./src/routes/booking.routes"));

// Swagger docs
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Mount domain routes (must be BEFORE 404 handler)
app.use("/api/expos", require("./src/routes/expo.routes"));
app.use("/api/expos/:expoId/booths", require("./src/routes/booth.routes"));
app.use("/api/expos/:expoId/sessions", require("./src/routes/session.routes"));
app.use("/api/expos/:expoId/messages", require("./src/routes/message.routes"));
app.use("/api/expos/:expoId/feedback", require("./src/routes/feedback.routes"));
app.use("/api/expos/:expoId/analytics", require("./src/routes/analytics.routes"));
app.use("/api/exhibitors", require("./src/routes/exhibitor.routes"));
app.use("/api/dev", require("./src/routes/dev.routes"));

// Not found handler
app.use((req, res) => {
    res.status(404).json({ message: "Route not found" });
});

// Global error handler
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    const status = err.status || 500;
    const message = err.message || "Internal server error";
    res.status(status).json({ message });
});

const PORT = process.env.PORT || 3000;

// Socket.IO basic events
io.on("connection", (socket) => {
    socket.on("joinExpo", (expoId) => socket.join(`expo:${expoId}`));
});

connectDB()
    .then(() => {
        server.listen(PORT, () => {
            console.log(`server running on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error("Failed to connect to database:", err);
        process.exit(1);
    });