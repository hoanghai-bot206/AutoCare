
import { io } from "socket.io-client";

// Địa chỉ Backend dùng chung với API
const SOCKET_URL = (
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV
        ? "http://localhost:5000"
        : "https://autocare-backend-08ds.onrender.com")
).replace(/\/+$/, "");

let socket = null;
let currentToken = null;

export const connectNotificationSocket = () => {
    const token = localStorage.getItem("token");

    if (!token) {
        disconnectNotificationSocket();
        return null;
    }

    // Nếu socket đã kết nối bằng token hiện tại thì dùng lại
    if (socket && currentToken === token) {
        if (!socket.connected) {
            socket.connect();
        }

        return socket;
    }

    // Nếu token thay đổi thì ngắt kết nối cũ
    if (socket) {
        socket.disconnect();
        socket = null;
    }

    currentToken = token;

    socket = io(SOCKET_URL, {
        auth: {
            token
        },
        transports: ["websocket", "polling"]
    });

    socket.on("connect", () => {
        console.log("Đã kết nối Notification Socket:", socket.id);
    });

    socket.on("connect_error", (error) => {
        console.error("Lỗi Notification Socket:", error.message);
    });

    socket.on("disconnect", (reason) => {
        console.log("Notification Socket đã ngắt:", reason);
    });

    return socket;
};

export const getNotificationSocket = () => socket;

export const disconnectNotificationSocket = () => {
    if (socket) {
        socket.disconnect();
        socket = null;
    }

    currentToken = null;
};
