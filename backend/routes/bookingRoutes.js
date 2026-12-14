const express = require("express");
const router = express.Router();

const {
    createBooking,
    getMyBookings,
    getAllBookings,
    getBookingById,
    updateBooking,
    cancelBooking,
    updateBookingStatus,
    deleteBooking
} = require("../controllers/bookingController");

const { protect, adminOnly } = require("../middleware/authMiddleware");

// Khách hàng tạo lịch đặt
router.post("/", protect, createBooking);

// Khách hàng xem lịch đặt của mình
router.get("/my", protect, getMyBookings);

// Admin xem tất cả lịch đặt
router.get("/", protect, adminOnly, getAllBookings);

// Admin cập nhật trạng thái
router.patch("/:id/status", protect, adminOnly, updateBookingStatus);

// Khách hàng hủy lịch đặt
router.patch("/:id/cancel", protect, cancelBooking);

// Xem chi tiết lịch đặt
router.get("/:id", protect, getBookingById);

// Cập nhật lịch đặt
router.put("/:id", protect, updateBooking);

// Admin xóa lịch đặt
router.delete("/:id", protect, adminOnly, deleteBooking);

module.exports = router;