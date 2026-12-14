
const express = require("express");
const cors = require("cors");
const http = require("http");

require("dotenv").config();

const connectDB = require("./config/db");

// Import Routes
const authRoutes = require("./routes/authRoutes");
const userRoutes = require("./routes/userRoutes");
const serviceRoutes = require("./routes/serviceRoutes");
const vehicleRoutes = require("./routes/vehicleRoutes");
const bookingRoutes = require("./routes/bookingRoutes");
const paymentRoutes = require("./routes/paymentRoutes");
const reviewModule = require("./routes/reviewRoutes");
const dashboardRoutes = require("./routes/dashboardRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

// Import Socket.IO
const {
    initializeNotificationSocket
} = require("./sockets/notificationSocket");

// Xử lý tương thích cách export reviewRoutes hiện tại
const reviewRoutes =
    typeof reviewModule === "function"
        ? reviewModule
        : reviewModule.router || reviewModule.default;

// Kiểm tra Routes
const routes = {
    authRoutes,
    userRoutes,
    serviceRoutes,
    vehicleRoutes,
    bookingRoutes,
    paymentRoutes,
    reviewRoutes,
    dashboardRoutes,
    notificationRoutes
};

for (const [name, route] of Object.entries(routes)) {
    console.log(`${name}:`, typeof route);
}

// Khởi tạo Express
const app = express();

// Tạo HTTP Server để sử dụng Socket.IO
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// API kiểm tra
app.get("/", (req, res) => {
    res.json({
        message: "Auto Care Backend API is running!",
        status: "Success"
    });
});

// Đăng ký API
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/services", serviceRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/notifications", notificationRoutes);

// Khởi động Server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Kết nối MongoDB trước
        await connectDB();

        // Khởi tạo Socket.IO
        initializeNotificationSocket(server);

        // Chạy HTTP Server
        server.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
            console.log("Socket.IO notification server is ready.");
        });

    } catch (error) {
        console.error("Cannot start server:", error.message);
        process.exit(1);
    }
};

startServer();
