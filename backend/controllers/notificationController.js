
const Notification = require("../models/Notification");

// GET: Lấy danh sách thông báo của tài khoản đang đăng nhập
exports.getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({
            recipient: req.user._id
        }).sort({ createdAt: -1 });

        const unreadCount = await Notification.countDocuments({
            recipient: req.user._id,
            isRead: false
        });

        res.status(200).json({
            success: true,
            unreadCount,
            total: notifications.length,
            notifications
        });
    } catch (error) {
        console.error("Get notifications error:", error);

        res.status(500).json({
            success: false,
            message: "Không thể lấy danh sách thông báo."
        });
    }
};

// GET: Đếm số thông báo chưa đọc
exports.getUnreadCount = async (req, res) => {
    try {
        const unreadCount = await Notification.countDocuments({
            recipient: req.user._id,
            isRead: false
        });

        res.status(200).json({
            success: true,
            unreadCount
        });
    } catch (error) {
        console.error("Unread count error:", error);

        res.status(500).json({
            success: false,
            message: "Không thể đếm thông báo chưa đọc."
        });
    }
};

// PUT: Đánh dấu một thông báo đã đọc
exports.markAsRead = async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            {
                _id: req.params.id,
                recipient: req.user._id
            },
            {
                isRead: true
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy thông báo."
            });
        }

        res.status(200).json({
            success: true,
            message: "Đã đánh dấu thông báo là đã đọc.",
            notification
        });
    } catch (error) {
        console.error("Mark notification read error:", error);

        res.status(500).json({
            success: false,
            message: "Không thể cập nhật thông báo."
        });
    }
};

// PUT: Đánh dấu tất cả thông báo đã đọc
exports.markAllAsRead = async (req, res) => {
    try {
        await Notification.updateMany(
            {
                recipient: req.user._id,
                isRead: false
            },
            {
                isRead: true
            }
        );

        res.status(200).json({
            success: true,
            message: "Đã đánh dấu tất cả thông báo là đã đọc."
        });
    } catch (error) {
        console.error("Mark all notifications read error:", error);

        res.status(500).json({
            success: false,
            message: "Không thể cập nhật thông báo."
        });
    }
};

// DELETE: Xóa một thông báo của chính tài khoản
exports.deleteNotification = async (req, res) => {
    try {
        const notification = await Notification.findOneAndDelete({
            _id: req.params.id,
            recipient: req.user._id
        });

        if (!notification) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy thông báo."
            });
        }

        res.status(200).json({
            success: true,
            message: "Đã xóa thông báo."
        });
    } catch (error) {
        console.error("Delete notification error:", error);

        res.status(500).json({
            success: false,
            message: "Không thể xóa thông báo."
        });
    }
};

// DELETE: Xóa tất cả thông báo của chính tài khoản
exports.deleteAllNotifications = async (req, res) => {
    try {
        await Notification.deleteMany({
            recipient: req.user._id
        });

        res.status(200).json({
            success: true,
            message: "Đã xóa tất cả thông báo."
        });
    } catch (error) {
        console.error("Delete all notifications error:", error);

        res.status(500).json({
            success: false,
            message: "Không thể xóa thông báo."
        });
    }
};
