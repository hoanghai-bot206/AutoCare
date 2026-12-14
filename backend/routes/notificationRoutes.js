
const express = require("express");
const router = express.Router();

const notificationController = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");

// Tất cả API thông báo đều yêu cầu đăng nhập
router.use(protect);

// Lấy danh sách thông báo của tài khoản
router.get("/", notificationController.getNotifications);

// Đếm số thông báo chưa đọc
router.get("/unread-count", notificationController.getUnreadCount);

// Đánh dấu tất cả thông báo đã đọc
router.put("/read-all", notificationController.markAllAsRead);

// Đánh dấu một thông báo đã đọc
router.put("/:id/read", notificationController.markAsRead);

// Xóa tất cả thông báo
router.delete("/delete-all", notificationController.deleteAllNotifications);

// Xóa một thông báo
router.delete("/:id", notificationController.deleteNotification);

module.exports = router;
