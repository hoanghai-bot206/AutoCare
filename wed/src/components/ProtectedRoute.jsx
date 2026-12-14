
import React from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";

function ProtectedRoute({ allowedRoles = [] }) {
    const location = useLocation();

    const token = localStorage.getItem("token");

    let user = null;

    try {
        user = JSON.parse(localStorage.getItem("user") || "null");
    } catch {
        user = null;
    }

    // Không có token hoặc user thì bắt đăng nhập
    if (!token || !user) {
        return (
            <Navigate
                to="/login"
                replace
                state={{
                    from: location,
                    message: "Vui lòng đăng nhập để đặt lịch dịch vụ."
                }}
            />
        );
    }

    // Kiểm tra quyền
    if (!allowedRoles.includes(user.role)) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default ProtectedRoute;
