
import axios from "axios";

// Địa chỉ Backend
const API_ORIGIN = (
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV
        ? "http://localhost:5000"
        : "https://autocare-backend-08ds.onrender.com")
).replace(/\/+$/, "");

// Tạo Axios instance
const api = axios.create({
    baseURL: `${API_ORIGIN}/api`,
    headers: {
        "Content-Type": "application/json",
    },
});

// Tự động lấy Token của người dùng đang đăng nhập
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => Promise.reject(error)
);

export { API_ORIGIN };

export default api;
