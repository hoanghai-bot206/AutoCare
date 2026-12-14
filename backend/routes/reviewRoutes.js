const express = require("express");
const router = express.Router();

const reviewController = require("../controllers/reviewController");
const { protect } = require("../middleware/authMiddleware");

// Lấy tất cả đánh giá - Public
router.get("/", reviewController.getAllReviews);

// Tạo đánh giá - Customer Token
router.post("/", protect, reviewController.createReview);

// Lấy đánh giá của tôi - Customer Token
router.get("/my", protect, reviewController.getMyReviews);

// Lấy chi tiết đánh giá - Public
router.get("/:id", reviewController.getReviewById);

// Cập nhật đánh giá - Customer Token
router.put("/:id", protect, reviewController.updateReview);

// Xóa đánh giá - Customer Token hoặc Admin Token
router.delete("/:id", protect, reviewController.deleteReview);

module.exports = router;
