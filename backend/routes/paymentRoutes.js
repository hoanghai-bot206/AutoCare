const express = require("express");
const router = express.Router();

const {
    createPayment,
    getMyPayments,
    getAllPayments,
    getPaymentById,
    updatePaymentStatus
} = require("../controllers/paymentController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Khách hàng tạo thanh toán
router.post("/", protect, createPayment);

// Khách hàng xem thanh toán của mình
router.get("/my", protect, getMyPayments);

// Admin xem tất cả thanh toán
router.get("/", protect, adminOnly, getAllPayments);

// Admin cập nhật trạng thái
router.patch("/:id/status", protect, adminOnly, updatePaymentStatus);

// Xem chi tiết (khách hàng sở hữu hoặc Admin)
router.get("/:id", protect, getPaymentById);

module.exports = router;