
const express = require("express");
const router = express.Router();

const {
    getServices,
    getServiceById,
    createService,
    updateService,
    deleteService
} = require("../controllers/serviceController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Xem danh sách dịch vụ
router.get("/", getServices);

// Xem chi tiết dịch vụ
router.get("/:id", getServiceById);

// Thêm dịch vụ - Admin
router.post("/", protect, adminOnly, createService);

// Cập nhật dịch vụ - Admin
router.put("/:id", protect, adminOnly, updateService);

// Xóa dịch vụ - Admin
router.delete("/:id", protect, adminOnly, deleteService);

module.exports = router;
