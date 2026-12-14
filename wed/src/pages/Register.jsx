
import React, { useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaLock
} from "react-icons/fa";

import "./Register.css";

function Register() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: "",
        password: "",
        confirmPassword: ""
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Xử lý nhập dữ liệu
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));

        setError("");
        setSuccess("");
    };

    // Xử lý đăng ký
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setSuccess("");

        const name = formData.name.trim();
        const email = formData.email.trim().toLowerCase();
        const phone = formData.phone.trim();

        // Kiểm tra dữ liệu
        if (
            !name ||
            !email ||
            !phone ||
            !formData.password ||
            !formData.confirmPassword
        ) {
            setError("Vui lòng nhập đầy đủ thông tin!");
            return;
        }

        if (!/^[0-9]{10,11}$/.test(phone)) {
            setError("Số điện thoại phải gồm 10 hoặc 11 chữ số!");
            return;
        }

        if (formData.password.length < 8) {
            setError("Mật khẩu phải có ít nhất 8 ký tự!");
            return;
        }

        if (formData.password !== formData.confirmPassword) {
            setError("Mật khẩu xác nhận không khớp!");
            return;
        }

        try {
            setLoading(true);

            const response = await axios.post(
                "http://localhost:5000/api/auth/register",
                {
                    name,
                    email,
                    phone,
                    password: formData.password
                }
            );

            setSuccess(
                response.data.message || "Đăng ký tài khoản thành công!"
            );

            // Xóa dữ liệu sau khi đăng ký thành công
            setFormData({
                name: "",
                email: "",
                phone: "",
                password: "",
                confirmPassword: ""
            });

        } catch (err) {
            console.error("Lỗi đăng ký:", err);

            if (err.response) {
                setError(
                    err.response.data.message ||
                    "Đăng ký thất bại!"
                );
            } else {
                setError(
                    "Không thể kết nối Backend. Vui lòng kiểm tra máy chủ!"
                );
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="register-page">
            <div className="register-container">

                {/* HEADER */}
                <div className="register-header">
                    <h1>
                        AUTO <span>CARE</span>
                    </h1>

                    <p>
                        Tạo tài khoản để trải nghiệm dịch vụ của chúng tôi
                    </p>
                </div>

                {/* FORM */}
                <form onSubmit={handleSubmit}>

                    {/* HỌ TÊN */}
                    <div className="register-form-group">
                        <label>Họ và tên</label>

                        <div className="register-input">
                            <FaUser />

                            <input
                                type="text"
                                name="name"
                                placeholder="Nhập họ và tên"
                                value={formData.name}
                                onChange={handleChange}
                                autoComplete="name"
                            />
                        </div>
                    </div>

                    {/* EMAIL */}
                    <div className="register-form-group">
                        <label>Email</label>

                        <div className="register-input">
                            <FaEnvelope />

                            <input
                                type="email"
                                name="email"
                                placeholder="Nhập địa chỉ email"
                                value={formData.email}
                                onChange={handleChange}
                                autoComplete="email"
                            />
                        </div>
                    </div>

                    {/* SỐ ĐIỆN THOẠI */}
                    <div className="register-form-group">
                        <label>Số điện thoại</label>

                        <div className="register-input">
                            <FaPhone />

                            <input
                                type="tel"
                                name="phone"
                                placeholder="Nhập số điện thoại"
                                value={formData.phone}
                                onChange={handleChange}
                                autoComplete="tel"
                            />
                        </div>
                    </div>

                    {/* MẬT KHẨU */}
                    <div className="register-form-group">
                        <label>Mật khẩu</label>

                        <div className="register-input">
                            <FaLock />

                            <input
                                type="password"
                                name="password"
                                placeholder="Tối thiểu 8 ký tự"
                                value={formData.password}
                                onChange={handleChange}
                                autoComplete="new-password"
                            />
                        </div>
                    </div>

                    {/* XÁC NHẬN MẬT KHẨU */}
                    <div className="register-form-group">
                        <label>Xác nhận mật khẩu</label>

                        <div className="register-input">
                            <FaLock />

                            <input
                                type="password"
                                name="confirmPassword"
                                placeholder="Nhập lại mật khẩu"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                autoComplete="new-password"
                            />
                        </div>
                    </div>

                    {/* THÔNG BÁO */}
                    {error && (
                        <div className="register-error">
                            {error}
                        </div>
                    )}

                    {success && (
                        <div className="register-success">
                            {success}
                        </div>
                    )}

                    {/* BUTTON */}
                    <button
                        type="submit"
                        className="register-button"
                        disabled={loading}
                    >
                        {loading ? "ĐANG ĐĂNG KÝ..." : "ĐĂNG KÝ TÀI KHOẢN"}
                    </button>

                </form>

                {/* LOGIN LINK */}
                <div className="register-login">
                    Đã có tài khoản?
                    <Link to="/login"> Đăng nhập ngay</Link>
                </div>

            </div>
        </div>
    );
}

export default Register;
