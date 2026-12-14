
const express = require("express");
const router = express.Router();

const {
    getAllUsers,
    getCustomers,
    getProfile,
    getUserById,
    updateProfile,
    updateUser,
    deleteUser,
    changePassword
} = require("../controllers/userController");

const {
    protect,
    adminOnly
} = require("../middleware/authMiddleware");

// Hồ sơ cá nhân - Customer hoặc Admin
router.get("/profile", protect, getProfile);
router.put("/profile", protect, updateProfile);

// Đổi mật khẩu - Customer hoặc Admin
router.put("/change-password", protect, changePassword);

// Các chức năng quản lý người dùng - Admin
router.get("/", protect, adminOnly, getAllUsers);
router.get("/customers", protect, adminOnly, getCustomers);
router.get("/:id", protect, adminOnly, getUserById);
router.put("/:id", protect, adminOnly, updateUser);
router.delete("/:id", protect, adminOnly, deleteUser);

module.exports = router;
