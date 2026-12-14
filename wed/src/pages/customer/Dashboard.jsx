
import React, { useState, useEffect } from "react";
import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

import {
    FaBars,
    FaTimes,
    FaTachometerAlt,
    FaCalendarPlus,
    FaCalendarCheck,
    FaCar,
    FaStar,
    FaUser,
    FaSignOutAlt,
    FaBell,
    FaTools,
    FaClock,
    FaCheckCircle,
    FaHourglassHalf,
    FaArrowRight,
    FaPhoneAlt,
    FaEnvelope,
    FaWallet
} from "react-icons/fa";

import { getMyBookings } from "../../services/bookingService";
import { getMyVehicles } from "../../services/vehicleService";

import "./Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();

    const [menuOpen, setMenuOpen] = useState(false);

    // Dữ liệu thống kê
    const [stats, setStats] = useState({
        totalBookings: 0,
        pendingBookings: 0,
        completedBookings: 0,
        totalVehicles: 0
    });

    // Danh sách lịch hẹn
    const [upcomingBookings, setUpcomingBookings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Lấy thông tin tài khoản
    let user = {};

    try {
        user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
        user = {};
    }

    const customerName = user.name || "Khách hàng";
    const customerEmail = user.email || "Chưa cập nhật email";
    const customerPhone = user.phone || "Chưa cập nhật số điện thoại";

    // Chuẩn hóa dữ liệu API
    const normalizeBookings = (response) => {
        if (Array.isArray(response)) return response;

        return (
            response?.bookings ||
            response?.data?.bookings ||
            []
        );
    };

    const normalizeVehicles = (response) => {
        if (Array.isArray(response)) return response;

        return (
            response?.vehicles ||
            response?.data?.vehicles ||
            []
        );
    };

    // Tải dữ liệu Dashboard
    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                setLoading(true);
                setError("");

                const [bookingResponse, vehicleResponse] =
                    await Promise.all([
                        getMyBookings(),
                        getMyVehicles()
                    ]);

                const bookings = normalizeBookings(bookingResponse);
                const vehicles = normalizeVehicles(vehicleResponse);

                // Thống kê lịch đặt
                const pendingCount = bookings.filter(
                    (booking) => booking.status === "pending"
                ).length;

                const completedCount = bookings.filter(
                    (booking) => booking.status === "completed"
                ).length;

                setStats({
                    totalBookings: bookings.length,
                    pendingBookings: pendingCount,
                    completedBookings: completedCount,
                    totalVehicles: vehicles.length
                });

                // Lấy lịch hẹn chưa hoàn thành hoặc chưa hủy
                const upcoming = bookings
                    .filter((booking) =>
                        ["pending", "confirmed", "inProgress"].includes(
                            booking.status
                        )
                    )
                    .sort((a, b) => {
                        const dateA = new Date(
                            `${a.bookingDate}T${a.bookingTime || "00:00"}`
                        );

                        const dateB = new Date(
                            `${b.bookingDate}T${b.bookingTime || "00:00"}`
                        );

                        return dateA - dateB;
                    })
                    .slice(0, 3);

                setUpcomingBookings(upcoming);

            } catch (err) {
                console.error("Lỗi tải dữ liệu Dashboard:", err);

                setError(
                    err.response?.data?.message ||
                    "Không thể tải dữ liệu Dashboard."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    // Định dạng ngày
    const formatDate = (date) => {
        if (!date) return "Chưa có ngày";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Chưa có ngày";
        }

        return parsedDate.toLocaleDateString("vi-VN");
    };

    // Trạng thái lịch đặt
    const getStatusLabel = (status) => {
        const statusMap = {
            pending: "Chờ xác nhận",
            confirmed: "Đã xác nhận",
            inProgress: "Đang thực hiện",
            completed: "Đã hoàn thành",
            cancelled: "Đã hủy"
        };

        return statusMap[status] || status;
    };

    // Danh sách menu khách hàng
    const menuItems = [
        {
            title: "Tổng quan",
            icon: <FaTachometerAlt />,
            path: "/customer/dashboard"
        },
        {
            title: "Đặt lịch dịch vụ",
            icon: <FaCalendarPlus />,
            path: "/customer/booking"
        },
        {
            title: "Lịch sử đặt lịch",
            icon: <FaCalendarCheck />,
            path: "/customer/bookings"
        },
        {
            title: "Quản lý thanh toán",
            icon: <FaWallet />,
            path: "/customer/payments"
        },
        {
            title: "Quản lý xe",
            icon: <FaCar />,
            path: "/customer/vehicles"
        },
        {
            title: "Đánh giá dịch vụ",
            icon: <FaStar />,
            path: "/customer/reviews"
        },
        {
            title: "Thông tin cá nhân",
            icon: <FaUser />,
            path: "/customer/profile"
        }
    ];

    // Kiểm tra menu đang được chọn
    const isActive = (path) => {
        if (path === "/customer/dashboard") {
            return location.pathname === path;
        }

        return location.pathname === path ||
            location.pathname.startsWith(path + "/");
    };

    // Đăng xuất
    const handleLogout = () => {
        const confirmed = window.confirm(
            "Bạn có chắc chắn muốn đăng xuất?"
        );

        if (!confirmed) return;

        localStorage.removeItem("token");
        localStorage.removeItem("user");

        navigate("/login", { replace: true });
    };

    const closeMenu = () => {
        setMenuOpen(false);
    };

    return (
        <div className="customer-dashboard">

            {/* MOBILE OVERLAY */}
            {menuOpen && (
                <div
                    className="dashboard-overlay"
                    onClick={closeMenu}
                />
            )}

            {/* SIDEBAR */}
            <aside
                className={`dashboard-sidebar ${
                    menuOpen ? "sidebar-open" : ""
                }`}
            >

                {/* LOGO */}
                <div className="dashboard-logo">
                    <div className="dashboard-logo-icon">
                        <FaTools />
                    </div>

                    <div>
                        <h2>
                            AUTO <span>CARE</span>
                        </h2>

                        <p>CUSTOMER PORTAL</p>
                    </div>

                    <button
                        className="sidebar-close"
                        onClick={closeMenu}
                        aria-label="Đóng menu"
                    >
                        <FaTimes />
                    </button>
                </div>

                {/* USER INFO */}
                <div className="sidebar-user">
                    <div className="sidebar-avatar">
                        {customerName.charAt(0).toUpperCase()}
                    </div>

                    <div className="sidebar-user-info">
                        <strong>{customerName}</strong>
                        <span>Khách hàng</span>
                    </div>
                </div>

                {/* MENU TITLE */}
                <div className="sidebar-section-title">
                    MENU KHÁCH HÀNG
                </div>

                {/* MENU */}
                <nav className="dashboard-menu">
                    {menuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={closeMenu}
                            className={`dashboard-menu-item ${
                                isActive(item.path) ? "active" : ""
                            }`}
                        >
                            <span className="menu-icon">
                                {item.icon}
                            </span>

                            <span>{item.title}</span>

                            {isActive(item.path) && (
                                <span className="active-indicator" />
                            )}
                        </Link>
                    ))}
                </nav>

                {/* SIDEBAR BOTTOM */}
                <div className="sidebar-bottom">

                    <div className="sidebar-support">
                        <div className="support-icon">
                            <FaPhoneAlt />
                        </div>

                        <div>
                            <strong>Hỗ trợ khách hàng</strong>
                            <span>0822.720.180</span>
                        </div>
                    </div>

                    <button
                        className="dashboard-logout"
                        onClick={handleLogout}
                    >
                        <FaSignOutAlt />
                        <span>Đăng xuất</span>
                    </button>

                </div>
            </aside>

            {/* MAIN CONTENT */}
            <main className="dashboard-main">

                {/* TOPBAR */}
                <header className="dashboard-topbar">

                    <div className="topbar-left">

                        <button
                            className="mobile-menu-button"
                            onClick={() => setMenuOpen(true)}
                            aria-label="Mở menu"
                        >
                            <FaBars />
                        </button>

                        <div>
                            <span className="topbar-breadcrumb">
                                Khách hàng / Tổng quan
                            </span>

                            <h1>Bảng điều khiển</h1>
                        </div>

                    </div>

                    <div className="topbar-right">

                        

                        <div className="topbar-user">
                        </div>

                    </div>
                </header>

                {/* DASHBOARD CONTENT */}
                <div className="dashboard-content">

                    {/* WELCOME */}
                    <section className="dashboard-welcome">

                        <div className="welcome-content">

                            <span className="welcome-label">
                                CHÀO MỪNG BẠN ĐẾN VỚI AUTO CARE
                            </span>

                            <h2>
                                Xin chào, {customerName}!
                            </h2>

                            <p>
                                Chăm sóc chiếc xe của bạn dễ dàng hơn.
                                Hãy đặt lịch bảo dưỡng hoặc sửa chữa
                                ngay hôm nay.
                            </p>

                            <Link
                                to="/customer/booking"
                                className="welcome-button"
                            >
                                <FaCalendarPlus />
                                Đặt lịch ngay
                                <FaArrowRight />
                            </Link>

                        </div>

                        <div className="welcome-decoration">
                            <FaCar />
                        </div>

                    </section>

                    {/* STATISTICS */}
                    <section className="dashboard-stats">

                        <div className="stat-card">
                            <div className="stat-icon stat-blue">
                                <FaCalendarCheck />
                            </div>

                            <div className="stat-information">
                                <span>Tổng lịch đặt</span>
                                <h3>
                                    {loading ? "--" : stats.totalBookings}
                                </h3>
                                <small>
                                    {loading
                                        ? "Đang tải dữ liệu..."
                                        : "Tổng lịch đặt của bạn"}
                                </small>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon stat-orange">
                                <FaHourglassHalf />
                            </div>

                            <div className="stat-information">
                                <span>Đang chờ xác nhận</span>
                                <h3>
                                    {loading ? "--" : stats.pendingBookings}
                                </h3>
                                <small>
                                    {loading
                                        ? "Đang tải dữ liệu..."
                                        : "Lịch đặt đang chờ xử lý"}
                                </small>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon stat-green">
                                <FaCheckCircle />
                            </div>

                            <div className="stat-information">
                                <span>Đã hoàn thành</span>
                                <h3>
                                    {loading ? "--" : stats.completedBookings}
                                </h3>
                                <small>
                                    {loading
                                        ? "Đang tải dữ liệu..."
                                        : "Lịch đặt đã hoàn thành"}
                                </small>
                            </div>
                        </div>

                        <div className="stat-card">
                            <div className="stat-icon stat-purple">
                                <FaCar />
                            </div>

                            <div className="stat-information">
                                <span>Xe của tôi</span>
                                <h3>
                                    {loading ? "--" : stats.totalVehicles}
                                </h3>
                                <small>
                                    {loading
                                        ? "Đang tải dữ liệu..."
                                        : "Tổng số xe đã đăng ký"}
                                </small>
                            </div>
                        </div>

                    </section>

                    {/* ERROR */}
                    {error && (
                        <div
                            style={{
                                padding: "12px 16px",
                                marginBottom: "20px",
                                borderRadius: "8px",
                                background: "#fff1f0",
                                color: "#cf1322"
                            }}
                        >
                            {error}
                        </div>
                    )}

                    {/* QUICK ACTIONS + ACCOUNT */}
                    <section className="dashboard-two-columns">

                        {/* QUICK ACTIONS */}
                        <div className="dashboard-panel">

                            <div className="panel-heading">
                                <div>
                                    <h3>Truy cập nhanh</h3>
                                    <p>Các chức năng thường dùng</p>
                                </div>
                            </div>

                            <div className="quick-action-grid">

                                <Link
                                    to="/customer/booking"
                                    className="quick-action"
                                >
                                    <div className="quick-action-icon orange-bg">
                                        <FaCalendarPlus />
                                    </div>

                                    <strong>Đặt lịch dịch vụ</strong>
                                    <span>Đặt lịch bảo dưỡng, sửa chữa</span>
                                    <FaArrowRight className="quick-arrow" />
                                </Link>

                                <Link
                                    to="/customer/bookings"
                                    className="quick-action"
                                >
                                    <div className="quick-action-icon blue-bg">
                                        <FaCalendarCheck />
                                    </div>

                                    <strong>Lịch sử đặt lịch</strong>
                                    <span>Theo dõi các lịch đã đặt</span>
                                    <FaArrowRight className="quick-arrow" />
                                </Link>

                                <Link
                                    to="/customer/vehicles"
                                    className="quick-action"
                                >
                                    <div className="quick-action-icon green-bg">
                                        <FaCar />
                                    </div>

                                    <strong>Quản lý xe</strong>
                                    <span>Thông tin các phương tiện</span>
                                    <FaArrowRight className="quick-arrow" />
                                </Link>

                                <Link
                                    to="/customer/payments"
                                    className="quick-action"
                                >
                                    <div className="quick-action-icon orange-bg">
                                        <FaWallet />
                                    </div>

                                    <strong>Quản lý thanh toán</strong>
                                    <span>Theo dõi lịch sử và trạng thái thanh toán</span>
                                    <FaArrowRight className="quick-arrow" />
                                </Link>

                                <Link
                                    to="/customer/reviews"
                                    className="quick-action"
                                >
                                    <div className="quick-action-icon purple-bg">
                                        <FaStar />
                                    </div>

                                    <strong>Đánh giá dịch vụ</strong>
                                    <span>Chia sẻ trải nghiệm của bạn</span>
                                    <FaArrowRight className="quick-arrow" />
                                </Link>

                            </div>
                        </div>

                        {/* ACCOUNT INFORMATION */}
                        <div className="dashboard-panel account-panel">

                            <div className="panel-heading">
                                <div>
                                    <h3>Thông tin tài khoản</h3>
                                    <p>Thông tin cá nhân của bạn</p>
                                </div>

                                <Link
                                    to="/customer/profile"
                                    className="edit-profile-link"
                                >
                                    Chỉnh sửa
                                </Link>
                            </div>

                            <div className="account-profile">

                                <div className="account-avatar">
                                    {customerName.charAt(0).toUpperCase()}
                                </div>

                                <div>
                                    <h4>{customerName}</h4>
                                    <span>Tài khoản khách hàng</span>
                                </div>

                            </div>

                            <div className="account-detail">
                                <FaEnvelope />

                                <div>
                                    <span>Email</span>
                                    <strong>{customerEmail}</strong>
                                </div>
                            </div>

                            <div className="account-detail">
                                <FaPhoneAlt />

                                <div>
                                    <span>Số điện thoại</span>
                                    <strong>{customerPhone}</strong>
                                </div>
                            </div>

                            <Link
                                to="/customer/profile"
                                className="account-button"
                            >
                                Quản lý hồ sơ
                                <FaArrowRight />
                            </Link>

                        </div>

                    </section>

                    {/* UPCOMING BOOKING */}
                    <section className="dashboard-panel upcoming-panel">

                        <div className="panel-heading">

                            <div>
                                <h3>Lịch hẹn sắp tới</h3>
                                <p>
                                    Theo dõi lịch bảo dưỡng và sửa chữa xe
                                </p>
                            </div>

                            <Link
                                to="/customer/bookings"
                                className="view-all-link"
                            >
                                Xem tất cả
                                <FaArrowRight />
                            </Link>

                        </div>

                        {loading ? (
                            <div className="empty-booking">
                                <div className="empty-booking-icon">
                                    <FaClock />
                                </div>

                                <h4>Đang tải lịch hẹn...</h4>
                                <p>Vui lòng chờ trong giây lát.</p>
                            </div>
                        ) : upcomingBookings.length === 0 ? (
                            <div className="empty-booking">

                                <div className="empty-booking-icon">
                                    <FaClock />
                                </div>

                                <h4>Chưa có lịch hẹn sắp tới</h4>

                                <p>
                                    Khi bạn đặt lịch bảo dưỡng hoặc sửa chữa,
                                    thông tin lịch hẹn sẽ xuất hiện tại đây.
                                </p>

                                <Link
                                    to="/customer/booking"
                                    className="empty-booking-button"
                                >
                                    Đặt lịch dịch vụ
                                </Link>

                            </div>
                        ) : (
                            <div style={{ display: "grid", gap: "14px" }}>
                                {upcomingBookings.map((booking) => (
                                    <div
                                        key={booking._id}
                                        style={{
                                            display: "flex",
                                            justifyContent: "space-between",
                                            alignItems: "center",
                                            flexWrap: "wrap",
                                            gap: "12px",
                                            padding: "16px",
                                            border: "1px solid #e5e7eb",
                                            borderRadius: "10px"
                                        }}
                                    >
                                        <div>
                                            <strong>
                                                {booking.service?.name ||
                                                    "Dịch vụ Auto Care"}
                                            </strong>

                                            <p style={{ margin: "6px 0" }}>
                                                <FaCar />{" "}
                                                {booking.vehicle?.licensePlate ||
                                                    booking.vehicle?.plateNumber ||
                                                    booking.vehicle?.name ||
                                                    "Thông tin xe"}
                                            </p>

                                            <small>
                                                <FaCalendarCheck />{" "}
                                                {formatDate(booking.bookingDate)}
                                                {" - "}
                                                {booking.bookingTime || "Chưa có giờ"}
                                            </small>
                                        </div>

                                        <span
                                            style={{
                                                padding: "7px 12px",
                                                borderRadius: "20px",
                                                background: "#fff7e6",
                                                color: "#d46b08",
                                                fontSize: "13px",
                                                fontWeight: 600
                                            }}
                                        >
                                            {getStatusLabel(booking.status)}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        )}

                    </section>

                    {/* FOOTER */}
                    <footer className="dashboard-footer">
                        <span>
                            © 2026 AUTO CARE. Tất cả quyền được bảo lưu.
                        </span>

                        <span>
                            Đồng hành cùng chiếc xe của bạn.
                        </span>
                    </footer>

                </div>
            </main>
        </div>
    );
}

export default Dashboard;
