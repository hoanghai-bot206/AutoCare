
const express = require("express");
const router = express.Router();

const {
  createVehicle,
  getMyVehicles,
  getAllVehicles,
  getVehicleById,
  updateVehicle,
  deleteVehicle,
} = require("../controllers/vehicleController");

const {
  protect,
  adminOnly,
} = require("../middleware/authMiddleware");

// Khách hàng thêm xe
router.post("/", protect, createVehicle);

// Khách hàng xem xe của mình
router.get("/my", protect, getMyVehicles);

// Admin xem tất cả xe
router.get("/", protect, adminOnly, getAllVehicles);

// Xem chi tiết xe
router.get("/:id", protect, getVehicleById);

// Cập nhật xe
router.put("/:id", protect, updateVehicle);

// Xóa xe
router.delete("/:id", protect, deleteVehicle);

module.exports = router;
