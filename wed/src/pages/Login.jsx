
import React, { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { loginUser } from "../services/authService";
import "./Login.css";

function Login() {
    const navigate = useNavigate();
    const location = useLocation();

    const [form, setForm] = useState({
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const message = location.state?.message;

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setLoading(true);

        try {
            const data = await loginUser(form);

            const token = data.token || data.accessToken;
            const user = data.user;

            if (!token || !user) {
                throw new Error(
                    "Phản hồi đăng nhập thiếu token hoặc thông tin người dùng."
                );
            }

            // Lưu thông tin đăng nhập
            localStorage.setItem("token", token);
            localStorage.setItem("user", JSON.stringify(user));

            // Quay lại trang khách muốn truy cập
            const from = location.state?.from;

            if (user.role === "admin") {
                navigate("/admin/dashboard", { replace: true });
            } else if (user.role === "customer") {
                if (from?.pathname?.startsWith("/customer/")) {
                    navigate(
                        from.pathname + (from.search || ""),
                        { replace: true }
                    );
                } else {
                    navigate("/customer/dashboard", { replace: true });
                }
            } else {
                navigate("/", { replace: true });
            }

        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Đăng nhập thất bại. Vui lòng thử lại."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-container">

                <div className="login-heading">
                    <h1>AUTO CARE</h1>
                    <h2>Đăng nhập</h2>
                    <p>Đăng nhập để sử dụng dịch vụ chăm sóc xe.</p>
                </div>

                {message && (
                    <div className="login-notice">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="login-error">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>

                    <div className="login-field">
                        <label>Email</label>
                        <input
                            type="email"
                            name="email"
                            value={form.email}
                            onChange={handleChange}
                            placeholder="Nhập email"
                            required
                        />
                    </div>

                    <div className="login-field">
                        <label>Mật khẩu</label>
                        <input
                            type="password"
                            name="password"
                            value={form.password}
                            onChange={handleChange}
                            placeholder="Nhập mật khẩu"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="login-submit"
                        disabled={loading}
                    >
                        {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                    </button>

                </form>

                <div className="login-register">
                    Chưa có tài khoản?
                    {" "}
                    <Link to="/register">Đăng ký ngay</Link>
                </div>

                <div className="login-home">
                    <Link to="/">← Quay lại trang chủ</Link>
                </div>

            </div>
        </div>
    );
}

export default Login;
