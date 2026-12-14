
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
    FaBell,
    FaCheck,
    FaCheckDouble,
    FaTrash,
    FaArrowLeft,
    FaInbox
} from "react-icons/fa";

import {
    getNotifications,
    markNotificationAsRead,
    markAllNotificationsAsRead,
    deleteNotification,
    deleteAllNotifications,
    notifyNotificationCountChanged
} from "../../services/notificationService";

import "./Notifications.css";

function Notifications() {
    const navigate = useNavigate();

    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [processing, setProcessing] = useState(false);

    const user = (() => {
        try {
            return JSON.parse(localStorage.getItem("user") || "null");
        } catch {
            return null;
        }
    })();

    const dashboardPath =
        user?.role === "admin"
            ? "/admin/dashboard"
            : "/customer/dashboard";

    // Tải danh sách thông báo
    const loadNotifications = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await getNotifications();

            setNotifications(response.notifications || []);
            setUnreadCount(response.unreadCount || 0);
        } catch (err) {
            console.error("Lỗi tải thông báo:", err);

            setError(
                err.response?.data?.message ||
                "Không thể tải danh sách thông báo."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadNotifications();
    }, []);

    // Đánh dấu một thông báo đã đọc
    const handleMarkAsRead = async (id) => {
        try {
            await markNotificationAsRead(id);

            setNotifications((prev) =>
                prev.map((item) =>
                    item._id === id
                        ? { ...item, isRead: true }
                        : item
                )
            );

            setUnreadCount((prev) => Math.max(0, prev - 1));

            notifyNotificationCountChanged();
        } catch (err) {
            console.error("Lỗi đánh dấu đã đọc:", err);

            alert(
                err.response?.data?.message ||
                "Không thể cập nhật thông báo."
            );
        }
    };

    // Đánh dấu tất cả đã đọc
    const handleMarkAllAsRead = async () => {
        if (unreadCount === 0) return;

        try {
            setProcessing(true);

            await markAllNotificationsAsRead();

            setNotifications((prev) =>
                prev.map((item) => ({
                    ...item,
                    isRead: true
                }))
            );

            setUnreadCount(0);

            notifyNotificationCountChanged();
        } catch (err) {
            console.error("Lỗi đánh dấu tất cả:", err);

            alert(
                err.response?.data?.message ||
                "Không thể đánh dấu tất cả thông báo."
            );
        } finally {
            setProcessing(false);
        }
    };

    // Xóa một thông báo
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Bạn có chắc chắn muốn xóa thông báo này?"
        );

        if (!confirmed) return;

        try {
            const target = notifications.find(
                (item) => item._id === id
            );

            await deleteNotification(id);

            setNotifications((prev) =>
                prev.filter((item) => item._id !== id)
            );

            if (target && !target.isRead) {
                setUnreadCount((prev) => Math.max(0, prev - 1));
            }

            notifyNotificationCountChanged();
        } catch (err) {
            console.error("Lỗi xóa thông báo:", err);

            alert(
                err.response?.data?.message ||
                "Không thể xóa thông báo."
            );
        }
    };

    // Xóa tất cả thông báo
    const handleDeleteAll = async () => {
        if (notifications.length === 0) return;

        const confirmed = window.confirm(
            "Bạn có chắc chắn muốn xóa tất cả thông báo?"
        );

        if (!confirmed) return;

        try {
            setProcessing(true);

            await deleteAllNotifications();

            setNotifications([]);
            setUnreadCount(0);

            notifyNotificationCountChanged();
        } catch (err) {
            console.error("Lỗi xóa tất cả thông báo:", err);

            alert(
                err.response?.data?.message ||
                "Không thể xóa tất cả thông báo."
            );
        } finally {
            setProcessing(false);
        }
    };

    // Nhấn vào thông báo
    const handleOpenNotification = async (notification) => {
        if (!notification.isRead) {
            await handleMarkAsRead(notification._id);
        }

        const link = notification.link;

        if (
            typeof link === "string" &&
            link.startsWith("/") &&
            !link.startsWith("//")
        ) {
            navigate(link);
        }
    };

    const getTypeLabel = (type) => {
        const labels = {
            booking: "Đặt lịch",
            payment: "Thanh toán",
            review: "Đánh giá",
            service: "Dịch vụ",
            user: "Tài khoản",
            system: "Hệ thống"
        };

        return labels[type] || "Thông báo";
    };

    const formatDate = (date) => {
        if (!date) return "";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "";
        }

        return parsedDate.toLocaleString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    };

    return (
        <div className="notifications-page">
            <div className="notifications-container">

                {/* HEADER */}
                <div className="notifications-header">
                    <div className="notifications-heading">
                        <Link
                            to={dashboardPath}
                            className="notifications-back"
                        >
                            <FaArrowLeft />
                            Quay lại Dashboard
                        </Link>

                        <h1>
                            <FaBell />
                            Thông báo
                        </h1>

                        <p>
                            Theo dõi các hoạt động và cập nhật từ Auto Care.
                        </p>
                    </div>

                    <div className="notifications-summary">
                        <strong>{unreadCount}</strong>
                        <span>Chưa đọc</span>
                    </div>
                </div>

                {/* ACTIONS */}
                <div className="notifications-toolbar">
                    <button
                        type="button"
                        onClick={handleMarkAllAsRead}
                        disabled={processing || unreadCount === 0}
                    >
                        <FaCheckDouble />
                        Đánh dấu tất cả đã đọc
                    </button>

                    <button
                        type="button"
                        className="notifications-delete-all"
                        onClick={handleDeleteAll}
                        disabled={processing || notifications.length === 0}
                    >
                        <FaTrash />
                        Xóa tất cả
                    </button>
                </div>

                {/* ERROR */}
                {error && (
                    <div className="notifications-error">
                        {error}

                        <button onClick={loadNotifications}>
                            Thử lại
                        </button>
                    </div>
                )}

                {/* LOADING */}
                {loading ? (
                    <div className="notifications-empty">
                        <div className="notifications-spinner" />
                        <p>Đang tải thông báo...</p>
                    </div>
                ) : notifications.length === 0 ? (
                    <div className="notifications-empty">
                        <FaInbox />
                        <h3>Chưa có thông báo</h3>
                        <p>
                            Khi có cập nhật mới, thông báo sẽ hiển thị tại đây.
                        </p>
                    </div>
                ) : (
                    <div className="notifications-list">
                        {notifications.map((notification) => (
                            <div
                                key={notification._id}
                                className={`notification-item ${
                                    notification.isRead ? "read" : "unread"
                                }`}
                            >
                                <button
                                    type="button"
                                    className="notification-item-content"
                                    onClick={() =>
                                        handleOpenNotification(notification)
                                    }
                                >
                                    <div className="notification-item-icon">
                                        <FaBell />
                                    </div>

                                    <div className="notification-item-info">
                                        <div className="notification-item-title">
                                            <strong>
                                                {notification.title}
                                            </strong>

                                            {!notification.isRead && (
                                                <span className="notification-unread-dot" />
                                            )}
                                        </div>

                                        <p>{notification.message}</p>

                                        <div className="notification-item-meta">
                                            <span>
                                                {getTypeLabel(notification.type)}
                                            </span>

                                            <span>
                                                {formatDate(notification.createdAt)}
                                            </span>
                                        </div>
                                    </div>
                                </button>

                                <div className="notification-item-actions">
                                    {!notification.isRead && (
                                        <button
                                            type="button"
                                            title="Đánh dấu đã đọc"
                                            onClick={() =>
                                                handleMarkAsRead(notification._id)
                                            }
                                        >
                                            <FaCheck />
                                        </button>
                                    )}

                                    <button
                                        type="button"
                                        className="notification-action-delete"
                                        title="Xóa thông báo"
                                        onClick={() =>
                                            handleDelete(notification._id)
                                        }
                                    >
                                        <FaTrash />
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
}

export default Notifications;
