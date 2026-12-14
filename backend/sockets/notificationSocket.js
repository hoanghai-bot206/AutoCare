
const { Server } = require("socket.io");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

let io;

const initializeNotificationSocket = (httpServer) => {
    io = new Server(httpServer, {
        cors: {
            origin: [
                "http://localhost:3000",
                "http://127.0.0.1:3000"
            ],
            methods: ["GET", "POST"],
            credentials: true
        }
    });

    // Xác thực tài khoản khi kết nối Socket.IO
    io.use(async (socket, next) => {
        try {
            const token = socket.handshake.auth?.token;

            if (!token) {
                return next(new Error("Không tìm thấy token."));
            }

            const decoded = jwt.verify(
                token,
                process.env.JWT_SECRET
            );

            const user = await User.findById(
                decoded.id || decoded._id || decoded.userId
            ).select("_id role");

            if (!user) {
                return next(new Error("Tài khoản không tồn tại."));
            }

            socket.user = user;

            next();
        } catch (error) {
            next(new Error("Token không hợp lệ hoặc đã hết hạn."));
        }
    });

    io.on("connection", (socket) => {
        const userId = socket.user._id.toString();

        // Mỗi tài khoản chỉ tham gia phòng riêng của mình
        socket.join(`user_${userId}`);

        console.log(
            `Socket connected: ${userId} (${socket.user.role})`
        );

        socket.on("disconnect", () => {
            console.log(`Socket disconnected: ${userId}`);
        });
    });

    return io;
};

// Gửi thông báo đến đúng tài khoản nhận
const sendNotification = (userId, notification) => {
    if (!io) {
        console.error("Notification Socket chưa được khởi tạo.");
        return;
    }

    io.to(`user_${userId}`).emit(
        "newNotification",
        notification
    );
};

const getIO = () => io;

module.exports = {
    initializeNotificationSocket,
    sendNotification,
    getIO
};
