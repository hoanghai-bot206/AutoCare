
import React, { useEffect, useState } from "react";
import {
    Link,
    useNavigate,
    useLocation
} from "react-router-dom";

import {
    FaBars,
    FaTimes,
    FaTachometerAlt,
    FaCalendarCheck,
    FaWallet,
    FaStar,
    FaUsers,
    FaCar,
    FaTools,
    FaSignOutAlt,
    FaChartLine,
    FaArrowRight,
    FaClock,
    FaCheckCircle,
    FaHourglassHalf,
    FaMoneyBillWave
} from "react-icons/fa";

import { getDashboardStats } from "../../services/dashboardService";
import NotificationBell from "../../components/NotificationBell";

import "./Dashboard.css";

function Dashboard() {
    const navigate = useNavigate();
    const location = useLocation();

    const [menuOpen, setMenuOpen] = useState(false);
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Lấy thông tin Admin
    let user = {};

    try {
        user = JSON.parse(localStorage.getItem("user") || "{}");
    } catch {
        user = {};
    }

    const adminName = user.name || "Quản trị viên";
    const adminEmail = user.email || "Chưa cập nhật email";

    // Menu Admin
    const menuItems = [
        {
            title: "Tổng quan",
            icon: <FaTachometerAlt />,
            path: "/admin/dashboard"
        },
        {
            title: "Quản lý đặt lịch",
            icon: <FaCalendarCheck />,
            path: "/admin/bookings"
        },
        {
            title: "Quản lý thanh toán",
            icon: <FaWallet />,
            path: "/admin/payments"
        },
        {
            title: "Quản lý đánh giá",
            icon: <FaStar />,
            path: "/admin/reviews"
        },
        {
            title: "Quản lý dịch vụ",
            icon: <FaTools />,
            path: "/admin/services"
        },
        {
            title: "Quản lý khách hàng",
            icon: <FaUsers />,
            path: "/admin/users"
        },
        {
            title: "Quản lý xe",
            icon: <FaCar />,
            path: "/admin/vehicles"
        }
    ];

    const isActive = (path) => {
        if (path === "/admin/dashboard") {
            return location.pathname === path;
        }

        return location.pathname === path ||
            location.pathname.startsWith(path + "/");
    };

    // Lấy dữ liệu Dashboard từ API
    const loadDashboard = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getDashboardStats();
            setDashboard(response.stats);
        } catch (err) {
            console.error("Dashboard error:", err);

            setError(
                err.response?.data?.message ||
                "Không thể tải dữ liệu Dashboard."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadDashboard();
    }, []);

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

    const closeMenu = () => setMenuOpen(false);

    const formatMoney = (value) => {
        return new Intl.NumberFormat("vi-VN").format(value || 0) + "đ";
    };

    const formatDate = (date, time) => {
        if (!date) return "Chưa có ngày";

        return (
            new Date(date).toLocaleDateString("vi-VN") +
            (time ? ` - ${time}` : "")
        );
    };

    const getStatus = (status) => {
        const statuses = {
            pending: "Chờ xác nhận",
            confirmed: "Đã xác nhận",
            inProgress: "Đang thực hiện",
            completed: "Hoàn thành",
            cancelled: "Đã hủy"
        };

        return statuses[status] || status;
    };

    const getStatusClass = (status) => {
        const classes = {
            pending: "pending",
            confirmed: "confirmed",
            inProgress: "inprogress",
            completed: "completed",
            cancelled: "cancelled"
        };

        return classes[status] || "pending";
    };

    const bookingStatuses = dashboard?.bookingStatuses || {};

    const statusItems = [
        {
            key: "pending",
            title: "Chờ xác nhận",
            icon: <FaHourglassHalf />
        },
        {
            key: "confirmed",
            title: "Đã xác nhận",
            icon: <FaCheckCircle />
        },
        {
            key: "inProgress",
            title: "Đang thực hiện",
            icon: <FaTools />
        },
        {
            key: "completed",
            title: "Hoàn thành",
            icon: <FaCheckCircle />
        },
        {
            key: "cancelled",
            title: "Đã hủy",
            icon: <FaTimes />
        }
    ];

    const statistics = dashboard ? [
        {
            title: "Tổng lịch đặt",
            value: dashboard.totalBookings,
            description: "Tổng số lịch trong hệ thống",
            icon: <FaCalendarCheck />,
            color: "blue",
            path: "/admin/bookings"
        },
        {
            title: "Khách hàng",
            value: dashboard.totalCustomers,
            description: "Tổng tài khoản khách hàng",
            icon: <FaUsers />,
            color: "orange",
            path: "/admin/users"
        },
        {
            title: "Dịch vụ hoạt động",
            value: dashboard.totalServices,
            description: "Số dịch vụ đang hoạt động",
            icon: <FaTools />,
            color: "purple",
            path: "/admin/services"
        },
        {
            title: "Tổng doanh thu",
            value: formatMoney(dashboard.totalRevenue),
            description: "Thanh toán đã thành công",
            icon: <FaWallet />,
            color: "green",
            path: "/admin/payments"
        }
    ] : [];

    const monthlyRevenue = dashboard?.monthlyRevenue || [];

    const maxRevenue = Math.max(
        ...monthlyRevenue.map(item => item.revenue || 0),
        1
    );

    return (
        <div className="admin-dashboard">

            {/* OVERLAY MOBILE */}
            {menuOpen && (
                <div
                    className="admin-dashboard-overlay"
                    onClick={closeMenu}
                />
            )}

            {/* SIDEBAR */}
            <aside className={`admin-sidebar ${menuOpen ? "admin-sidebar-open" : ""}`}>

                <div className="admin-logo">
                    <div className="admin-logo-icon">
                        <FaTools />
                    </div>

                    <div>
                        <h2>AUTO <span>CARE</span></h2>
                        <p>ADMIN PORTAL</p>
                    </div>

                    <button
                        className="admin-sidebar-close"
                        onClick={closeMenu}
                        aria-label="Đóng menu"
                    >
                        <FaTimes />
                    </button>
                </div>

                {/* ADMIN INFO */}
                <div className="admin-sidebar-user">
                    <div className="admin-avatar">
                        {adminName.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <strong>{adminName}</strong>
                        <span>Quản trị viên</span>
                    </div>
                </div>

                <div className="admin-sidebar-title">
                    MENU QUẢN TRỊ
                </div>

                <nav className="admin-sidebar-menu">
                    {menuItems.map(item => (
                        <Link
                            key={item.path}
                            to={item.path}
                            onClick={closeMenu}
                            className={`admin-menu-item ${
                                isActive(item.path) ? "active" : ""
                            }`}
                        >
                            <span className="admin-menu-icon">
                                {item.icon}
                            </span>

                            <span>{item.title}</span>

                            {isActive(item.path) && (
                                <span className="admin-active-indicator" />
                            )}
                        </Link>
                    ))}
                </nav>

                <div className="admin-sidebar-bottom">
                    <div className="admin-support">
                        <div className="admin-support-icon">
                            <FaTools />
                        </div>

                        <div>
                            <strong>Hệ thống Auto Care</strong>
                            <span>Quản lý trung tâm</span>
                        </div>
                    </div>

                    <button
                        className="admin-logout"
                        onClick={handleLogout}
                    >
                        <FaSignOutAlt />
                        <span>Đăng xuất</span>
                    </button>
                </div>
            </aside>

            {/* MAIN */}
            <main className="admin-main">

                {/* TOPBAR */}
                <header className="admin-topbar">

                    <div className="admin-topbar-left">
                        <button
                            className="admin-mobile-menu"
                            onClick={() => setMenuOpen(true)}
                            aria-label="Mở menu"
                        >
                            <FaBars />
                        </button>

                        <div>
                            <span className="admin-breadcrumb">
                                Quản trị viên / Tổng quan
                            </span>

                            <h1>Bảng điều khiển</h1>
                        </div>
                    </div>

                    <div className="admin-topbar-right">

                        {/* NOTIFICATION */}
                        <NotificationBell
                            className={`admin-notification ${
                                location.pathname.startsWith("/notifications")
                                    ? "active"
                                    : ""
                            }`}
                        />

                        {/* ADMIN PROFILE */}
                        <div className="admin-topbar-profile">
                            <div className="admin-topbar-avatar">
                                {adminName.charAt(0).toUpperCase()}
                            </div>

                            <div>
                                <strong>{adminName}</strong>
                                <span>Administrator</span>
                            </div>
                        </div>
                    </div>
                </header>

                {/* CONTENT */}
                <div className="admin-content">

                    {/* WELCOME */}
                    <section className="admin-welcome">
                        <div>
                            <span className="admin-welcome-label">
                                AUTO CARE MANAGEMENT SYSTEM
                            </span>

                            <h2>Xin chào, {adminName}!</h2>

                            <p>
                                Chào mừng bạn đến với hệ thống quản trị Auto Care.
                                Theo dõi và quản lý hoạt động trung tâm tại đây.
                            </p>
                        </div>

                        <div className="admin-welcome-decoration">
                            <FaTools />
                        </div>
                    </section>

                    {/* LOADING */}
                    {loading && (
                        <div className="admin-data-message">
                            <div className="admin-spinner" />
                            Đang tải dữ liệu từ hệ thống...
                        </div>
                    )}

                    {/* ERROR */}
                    {!loading && error && (
                        <div className="admin-data-error">
                            <p>{error}</p>

                            <button onClick={loadDashboard}>
                                Thử tải lại
                            </button>
                        </div>
                    )}

                    {/* DASHBOARD DATA */}
                    {!loading && !error && dashboard && (
                        <>
                            {/* STATISTICS */}
                            <section className="admin-statistics">
                                {statistics.map(item => (
                                    <Link
                                        to={item.path}
                                        className="admin-stat-card"
                                        key={item.title}
                                    >
                                        <div className={`admin-stat-icon ${item.color}`}>
                                            {item.icon}
                                        </div>

                                        <div className="admin-stat-info">
                                            <span>{item.title}</span>
                                            <h3>{item.value}</h3>
                                            <small>{item.description}</small>
                                        </div>

                                        <FaArrowRight className="admin-stat-arrow" />
                                    </Link>
                                ))}
                            </section>

                            {/* CHARTS */}
                            <section className="admin-dashboard-grid">

                                {/* REVENUE */}
                                <div className="admin-panel">
                                    <div className="admin-panel-heading">
                                        <div>
                                            <h3>
                                                <FaChartLine />
                                                Doanh thu theo tháng
                                            </h3>

                                            <p>
                                                Thống kê doanh thu năm {new Date().getFullYear()}
                                            </p>
                                        </div>

                                        <span className="admin-panel-tag">
                                            12 tháng
                                        </span>
                                    </div>

                                    <div className="admin-revenue-chart">
                                        <div className="admin-revenue-bars">
                                            {monthlyRevenue.map(item => (
                                                <div
                                                    className="admin-revenue-column"
                                                    key={item.month}
                                                >
                                                    <div className="admin-revenue-bar-area">
                                                        <div
                                                            className="admin-revenue-bar"
                                                            style={{
                                                                height: `${(item.revenue / maxRevenue) * 100}%`
                                                            }}
                                                            title={formatMoney(item.revenue)}
                                                        />
                                                    </div>

                                                    <span>T{item.month}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="admin-revenue-total">
                                        <span>Tổng doanh thu</span>
                                        <strong>
                                            {formatMoney(dashboard.totalRevenue)}
                                        </strong>
                                    </div>
                                </div>

                                {/* BOOKING STATUS */}
                                <div className="admin-panel">
                                    <div className="admin-panel-heading">
                                        <div>
                                            <h3>
                                                <FaChartLine />
                                                Trạng thái đặt lịch
                                            </h3>

                                            <p>
                                                Tình hình xử lý lịch đặt
                                            </p>
                                        </div>
                                    </div>

                                    <div className="admin-status-total">
                                        <strong>{dashboard.totalBookings}</strong>
                                        <span>Tổng lịch đặt</span>
                                    </div>

                                    <div className="admin-status-list">
                                        {statusItems.map(item => (
                                            <div
                                                className="admin-status-item"
                                                key={item.key}
                                            >
                                                <span className={`admin-status-icon ${item.key}`}>
                                                    {item.icon}
                                                </span>

                                                <span>{item.title}</span>

                                                <strong>
                                                    {bookingStatuses[item.key] || 0}
                                                </strong>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </section>

                            {/* RECENT BOOKINGS */}
                            <section className="admin-panel admin-recent-panel">

                                <div className="admin-panel-heading">
                                    <div>
                                        <h3>
                                            <FaCalendarCheck />
                                            Lịch đặt gần đây
                                        </h3>

                                        <p>
                                            Các lịch đặt mới nhất từ khách hàng
                                        </p>
                                    </div>

                                    <Link
                                        to="/admin/bookings"
                                        className="admin-view-all"
                                    >
                                        Xem tất cả <FaArrowRight />
                                    </Link>
                                </div>

                                <div className="admin-table-wrapper">
                                    <table className="admin-booking-table">
                                        <thead>
                                            <tr>
                                                <th>Khách hàng</th>
                                                <th>Xe</th>
                                                <th>Dịch vụ</th>
                                                <th>Ngày đặt</th>
                                                <th>Trạng thái</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {dashboard.recentBookings?.length > 0 ? (
                                                dashboard.recentBookings.map(booking => (
                                                    <tr key={booking._id}>
                                                        <td>
                                                            <strong>
                                                                {booking.user?.name || "Khách hàng"}
                                                            </strong>

                                                            <small>
                                                                {booking.user?.phone || booking.user?.email || ""}
                                                            </small>
                                                        </td>

                                                        <td>
                                                            {booking.vehicle
                                                                ? `${booking.vehicle.brand || ""} ${booking.vehicle.model || ""}`
                                                                : "Chưa có thông tin"}
                                                        </td>

                                                        <td>
                                                            {booking.service?.name || "Dịch vụ"}
                                                        </td>

                                                        <td>
                                                            {formatDate(
                                                                booking.bookingDate,
                                                                booking.bookingTime
                                                            )}
                                                        </td>

                                                        <td>
                                                            <span className={`admin-booking-status ${getStatusClass(booking.status)}`}>
                                                                {getStatus(booking.status)}
                                                            </span>
                                                        </td>
                                                    </tr>
                                                ))
                                            ) : (
                                                <tr>
                                                    <td colSpan="5" className="admin-empty-row">
                                                        Chưa có lịch đặt nào.
                                                    </td>
                                                </tr>
                                            )}
                                        </tbody>
                                    </table>
                                </div>
                            </section>

                            {/* QUICK ACCESS */}
                            <section className="admin-panel admin-quick-panel">
                                <div className="admin-panel-heading">
                                    <div>
                                        <h3>Truy cập nhanh</h3>
                                        <p>Các chức năng quản lý thường dùng</p>
                                    </div>
                                </div>

                                <div className="admin-quick-grid">
                                    <Link to="/admin/bookings">
                                        <FaCalendarCheck />
                                        <span>Quản lý đặt lịch</span>
                                        <FaArrowRight />
                                    </Link>

                                    <Link to="/admin/payments">
                                        <FaMoneyBillWave />
                                        <span>Quản lý thanh toán</span>
                                        <FaArrowRight />
                                    </Link>

                                    <Link to="/admin/services">
                                        <FaTools />
                                        <span>Quản lý dịch vụ</span>
                                        <FaArrowRight />
                                    </Link>

                                    <Link to="/admin/users">
                                        <FaUsers />
                                        <span>Quản lý khách hàng</span>
                                        <FaArrowRight />
                                    </Link>
                                </div>
                            </section>
                        </>
                    )}

                    {/* FOOTER */}
                    <footer className="admin-footer">
                        <span>
                            © 2026 AUTO CARE. Tất cả quyền được bảo lưu.
                        </span>

                        <button onClick={loadDashboard}>
                            <FaClock /> Làm mới dữ liệu
                        </button>
                    </footer>
                </div>
            </main>
        </div>
    );
}

export default Dashboard;
