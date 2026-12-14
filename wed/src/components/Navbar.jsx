
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import {
    FaHome,
    FaInfoCircle,
    FaTools,
    FaCar,
    FaCalendarAlt,
    FaUserCircle,
    FaStar
} from "react-icons/fa";

import NotificationBell from "./NotificationBell";

import "./Navbar.css";

function Navbar() {
    const location = useLocation();

    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    });

    // Cập nhật tài khoản khi đăng nhập hoặc chuyển trang
    useEffect(() => {
        const updateUser = () => {
            try {
                const token = localStorage.getItem("token");
                const currentUser = JSON.parse(
                    localStorage.getItem("user") || "null"
                );

                setUser(token && currentUser ? currentUser : null);
            } catch {
                setUser(null);
            }
        };

        updateUser();

        window.addEventListener("storage", updateUser);

        return () => {
            window.removeEventListener("storage", updateUser);
        };
    }, [location]);

    // Xác định Dashboard theo vai trò
    const dashboardPath =
        user?.role === "admin"
            ? "/admin/dashboard"
            : "/customer/dashboard";

    return (
        <nav className="navbar">
            <div className="navbar-container">

                {/* MENU */}
                <ul className="navbar-menu">

                    <li>
                        <Link
                            to="/"
                            className={
                                location.pathname === "/" ? "active" : ""
                            }
                        >
                            <FaHome /> Trang chủ
                        </Link>
                    </li>

                    <li>
                        <Link
                            to="/about"
                            className={
                                location.pathname === "/about" ? "active" : ""
                            }
                        >
                            <FaInfoCircle /> Giới thiệu
                        </Link>
                    </li>

                    <li>
                        <Link
                            to="/services"
                            className={
                                location.pathname === "/services" ? "active" : ""
                            }
                        >
                            <FaTools /> Dịch vụ
                        </Link>
                    </li>

                    <li>
                        <Link
                            to="/vehiclesModel"
                            className={
                                location.pathname === "/vehiclesModel" ? "active" : ""
                            }
                        >
                            <FaCar /> Các dòng xe
                        </Link>
                    </li>

                    {/* ĐÁNH GIÁ CÔNG KHAI */}
                    <li>
                        <Link
                            to="/reviews"
                            className={
                                location.pathname === "/reviews" ? "active" : ""
                            }
                        >
                            <FaStar /> Đánh giá
                        </Link>
                    </li>

                    {/* ĐẶT LỊCH */}
                    <li>
                        <Link
                            to="/customer/booking"
                            className={
                                location.pathname === "/customer/booking"
                                    ? "active"
                                    : ""
                            }
                        >
                            <FaCalendarAlt /> Đặt lịch
                        </Link>
                    </li>

                </ul>

                {/* RIGHT SIDE */}
                <div className="navbar-right">

                    {/* ICON THÔNG BÁO */}
                    {user && (
                        <NotificationBell
                            className={`navbar-notification ${
                                location.pathname.startsWith("/notifications")
                                    ? "active"
                                    : ""
                            }`}
                        />
                    )}

                    {/* ACCOUNT */}
                    <Link
                        to={user ? dashboardPath : "/login"}
                        className="navbar-account"
                    >
                        <FaUserCircle className="navbar-avatar" />

                        <div className="navbar-account-info">
                            {user ? (
                                <>
                                    <span className="navbar-account-name">
                                        {user.name || "Tài khoản"}
                                    </span>

                                    <span className="navbar-account-email">
                                        {user.email || ""}
                                    </span>
                                </>
                            ) : (
                                <>
                                    <span className="navbar-account-name">
                                        Bạn chưa đăng nhập
                                    </span>

                                    <span className="navbar-account-email">
                                        Nhấn để đăng nhập
                                    </span>
                                </>
                            )}
                        </div>
                    </Link>

                </div>
            </div>
        </nav>
    );
}

export default Navbar;
