
const mongoose = require("mongoose");
const Vehicle = require("../models/Vehicle");

// Thêm xe
exports.createVehicle = async (req, res) => {
  try {
    const { brand, model, licensePlate, color, year } = req.body;

    const vehicle = await Vehicle.create({
      user: req.user._id,
      brand,
      model,
      licensePlate,
      color,
      year,
    });

    res.status(201).json({
      message: "Thêm xe thành công",
      vehicle,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Biển số xe đã tồn tại",
      });
    }

    res.status(400).json({
      message: error.message,
    });
  }
};

// Khách hàng xem xe của mình
exports.getMyVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      message: "Lấy danh sách xe thành công",
      total: vehicles.length,
      vehicles,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Admin xem tất cả xe
exports.getAllVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      message: "Lấy tất cả xe thành công",
      total: vehicles.length,
      vehicles,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Xem chi tiết xe
exports.getVehicleById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "ID xe không hợp lệ",
      });
    }

    const vehicle = await Vehicle.findById(id)
      .populate("user", "name email");

    if (!vehicle) {
      return res.status(404).json({
        message: "Không tìm thấy xe",
      });
    }

    const isOwner =
      vehicle.user._id.toString() === req.user._id.toString();

    if (req.user.role !== "admin" && !isOwner) {
      return res.status(403).json({
        message: "Bạn không có quyền xem xe này",
      });
    }

    res.status(200).json({
      message: "Lấy thông tin xe thành công",
      vehicle,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Cập nhật xe
exports.updateVehicle = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "ID xe không hợp lệ",
      });
    }

    const vehicle = await Vehicle.findById(id);

    if (!vehicle) {
      return res.status(404).json({
        message: "Không tìm thấy xe",
      });
    }

    const isOwner =
      vehicle.user.toString() === req.user._id.toString();

    if (req.user.role !== "admin" && !isOwner) {
      return res.status(403).json({
        message: "Bạn không có quyền sửa xe này",
      });
    }

    const allowedFields = [
      "brand",
      "model",
      "licensePlate",
      "color",
      "year",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        vehicle[field] = req.body[field];
      }
    });

    await vehicle.save();

    res.status(200).json({
      message: "Cập nhật xe thành công",
      vehicle,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Biển số xe đã tồn tại",
      });
    }

    res.status(400).json({
      message: error.message,
    });
  }
};

// Xóa xe
exports.deleteVehicle = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "ID xe không hợp lệ",
      });
    }

    const vehicle = await Vehicle.findById(id);

    if (!vehicle) {
      return res.status(404).json({
        message: "Không tìm thấy xe",
      });
    }

    const isOwner =
      vehicle.user.toString() === req.user._id.toString();

    if (req.user.role !== "admin" && !isOwner) {
      return res.status(403).json({
        message: "Bạn không có quyền xóa xe này",
      });
    }

    await vehicle.deleteOne();

    res.status(200).json({
      message: "Xóa xe thành công",
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};
