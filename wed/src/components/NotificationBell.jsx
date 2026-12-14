
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaBell } from "react-icons/fa";

import { getUnreadCount } from "../services/notificationService";
import {
    connectNotificationSocket
} from "../services/notificationSocket";

import "./NotificationBell.css";

function NotificationBell({ className = "" }) {
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        let mounted = true;

        const loadUnreadCount = async () => {
            try {
                const response = await getUnreadCount();

                if (mounted) {
                    setUnreadCount(response.unreadCount || 0);
                }
            } catch (error) {
                console.error(
                    "Lỗi lấy số thông báo chưa đọc:",
                    error
                );
            }
        };

        const token = localStorage.getItem("token");

        if (!token) {
            setUnreadCount(0);
            return;
        }

        loadUnreadCount();

        const socket = connectNotificationSocket();

        const handleNewNotification = () => {
            if (mounted) {
                setUnreadCount((prev) => prev + 1);
            }
        };

        const handleCountChanged = () => {
            loadUnreadCount();
        };

        socket?.on("newNotification", handleNewNotification);

        window.addEventListener(
            "notification-count-updated",
            handleCountChanged
        );

        return () => {
            mounted = false;

            socket?.off(
                "newNotification",
                handleNewNotification
            );

            window.removeEventListener(
                "notification-count-updated",
                handleCountChanged
            );
        };
    }, []);

    return (
        <Link
            to="/notifications"
            className={`notification-bell ${className}`}
            title="Thông báo"
            aria-label={`Thông báo, ${unreadCount} chưa đọc`}
        >
            <FaBell />

            {unreadCount > 0 && (
                <span className="notification-badge">
                    {unreadCount > 99 ? "99+" : unreadCount}
                </span>
            )}
        </Link>
    );
}

export default NotificationBell;
