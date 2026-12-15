
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { sendNotification } = require("../sockets/notificationSocket");

// Gửi thông báo cho tất cả Admin
const notifyAdmins = async (title, message) => {
  try {
    const admins = await User.find({ role: "admin" }).select("_id");

    await Promise.all(
      admins.map(async (admin) => {
        const notification = await Notification.create({
          recipient: admin._id,
          title,
          message,
          type: "user",
          link: "/notifications"
        });

        sendNotification(admin._id.toString(), notification);
      })
    );
  } catch (error) {
    console.error("Gửi thông báo User cho Admin thất bại:", error.message);
  }
};

// Gửi thông báo cho một người dùng
const notifyUser = async (userId, title, message) => {
  try {
    const notification = await Notification.create({
      recipient: userId,
      title,
      message,
      type: "user",
      link: "/notifications"
    });

    sendNotification(userId.toString(), notification);
  } catch (error) {
    console.error("Gửi thông báo User thất bại:", error.message);
  }
};

// 1. LẤY TẤT CẢ NGƯỜI DÙNG - ADMIN
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password");

    return res.status(200).json({
      message: "Lấy danh sách người dùng thành công",
      total: users.length,
      users
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi lấy danh sách người dùng",
      error: error.message
    });
  }
};

// 2. LẤY DANH SÁCH KHÁCH HÀNG - ADMIN
exports.getCustomers = async (req, res) => {
  try {
    const customers = await User.find({
      role: "customer"
    }).select("-password");

    return res.status(200).json({
      message: "Lấy danh sách khách hàng thành công",
      total: customers.length,
      customers
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi lấy danh sách khách hàng",
      error: error.message
    });
  }
};

// 3. LẤY HỒ SƠ CÁ NHÂN
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "Không tìm thấy tài khoản"
      });
    }

    return res.status(200).json({
      message: "Lấy thông tin cá nhân thành công",
      user
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi lấy thông tin cá nhân",
      error: error.message
    });
  }
};

// 4. LẤY NGƯỜI DÙNG THEO ID - ADMIN
exports.getUserById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "ID người dùng không hợp lệ"
      });
    }

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "Không tìm thấy người dùng"
      });
    }

    return res.status(200).json({
      message: "Lấy thông tin người dùng thành công",
      user
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi lấy thông tin người dùng",
      error: error.message
    });
  }
};

// 5. CẬP NHẬT HỒ SƠ CÁ NHÂN
exports.updateProfile = async (req, res) => {
  try {
    const { name, email, phone } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Không tìm thấy tài khoản"
      });
    }

    const changedFields = [];

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Họ tên không được để trống"
        });
      }

      const normalizedName = name.trim();

      if (user.name !== normalizedName) {
        user.name = normalizedName;
        changedFields.push("họ tên");
      }
    }

    if (email !== undefined) {
      if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({
          message: "Email không được để trống"
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existing = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id }
      });

      if (existing) {
        return res.status(400).json({
          message: "Email đã được sử dụng"
        });
      }

      if (user.email !== normalizedEmail) {
        user.email = normalizedEmail;
        changedFields.push("email");
      }
    }

    if (phone !== undefined) {
      if (typeof phone !== "string") {
        return res.status(400).json({
          message: "Số điện thoại không hợp lệ"
        });
      }

      const normalizedPhone = phone.trim();

      if (
        normalizedPhone &&
        !/^[0-9]{10,11}$/.test(normalizedPhone)
      ) {
        return res.status(400).json({
          message: "Số điện thoại phải gồm 10 hoặc 11 chữ số"
        });
      }

      if (user.phone !== normalizedPhone) {
        user.phone = normalizedPhone;
        changedFields.push("số điện thoại");
      }
    }

    await user.save();

    // Customer thay đổi thông tin cá nhân -> thông báo cho Admin
    if (user.role === "customer" && changedFields.length > 0) {
      await notifyAdmins(
        "Khách hàng cập nhật thông tin",
        `${user.name} vừa thay đổi ${changedFields.join(", ")} trong hồ sơ cá nhân.`
      );
    }

    const safeUser = await User.findById(user._id).select("-password");

    return res.status(200).json({
      message: "Cập nhật hồ sơ thành công",
      user: safeUser
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Email đã được sử dụng"
      });
    }

    return res.status(500).json({
      message: "Lỗi cập nhật hồ sơ",
      error: error.message
    });
  }
};

// 6. ADMIN CẬP NHẬT TÀI KHOẢN
exports.updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, phone, role } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "ID người dùng không hợp lệ"
      });
    }

    if (
      role !== undefined &&
      !["admin", "customer"].includes(role)
    ) {
      return res.status(400).json({
        message: "Vai trò chỉ được là admin hoặc customer"
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        message: "Không tìm thấy người dùng"
      });
    }

    const oldRole = user.role;
    const changedFields = [];

    if (name !== undefined) {
      if (typeof name !== "string" || !name.trim()) {
        return res.status(400).json({
          message: "Họ tên không được để trống"
        });
      }

      const normalizedName = name.trim();

      if (user.name !== normalizedName) {
        user.name = normalizedName;
        changedFields.push("họ tên");
      }
    }

    if (email !== undefined) {
      if (typeof email !== "string" || !email.trim()) {
        return res.status(400).json({
          message: "Email không được để trống"
        });
      }

      const normalizedEmail = email.trim().toLowerCase();

      const existing = await User.findOne({
        email: normalizedEmail,
        _id: { $ne: user._id }
      });

      if (existing) {
        return res.status(400).json({
          message: "Email đã được sử dụng"
        });
      }

      if (user.email !== normalizedEmail) {
        user.email = normalizedEmail;
        changedFields.push("email");
      }
    }

    if (phone !== undefined) {
      if (typeof phone !== "string") {
        return res.status(400).json({
          message: "Số điện thoại không hợp lệ"
        });
      }

      const normalizedPhone = phone.trim();

      if (
        normalizedPhone &&
        !/^[0-9]{10,11}$/.test(normalizedPhone)
      ) {
        return res.status(400).json({
          message: "Số điện thoại phải gồm 10 hoặc 11 chữ số"
        });
      }

      if (user.phone !== normalizedPhone) {
        user.phone = normalizedPhone;
        changedFields.push("số điện thoại");
      }
    }

    if (role !== undefined && user.role !== role) {
      user.role = role;
      changedFields.push("vai trò");
    }

    await user.save();

    // Admin cập nhật tài khoản Customer -> thông báo cho Customer đó
    if (
      oldRole === "customer" &&
      user.role === "customer" &&
      changedFields.length > 0
    ) {
      await notifyUser(
        user._id,
        "Tài khoản được cập nhật",
        "Quản trị viên vừa cập nhật thông tin tài khoản của bạn."
      );
    }

    const safeUser = await User.findById(user._id).select("-password");

    return res.status(200).json({
      message: "Cập nhật tài khoản thành công",
      user: safeUser
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "Email đã được sử dụng"
      });
    }

    return res.status(500).json({
      message: "Lỗi cập nhật tài khoản",
      error: error.message
    });
  }
};


// 7. ADMIN XÓA TÀI KHOẢN KHÁCH HÀNG VÀ TOÀN BỘ DỮ LIỆU LIÊN QUAN
exports.deleteUser = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;

    // Kiểm tra ID
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "ID người dùng không hợp lệ"
      });
    }

    // Không cho phép tự xóa tài khoản đang đăng nhập
    if (id === String(req.user._id)) {
      return res.status(400).json({
        message: "Không thể tự xóa tài khoản đang đăng nhập"
      });
    }

    // Chỉ cho phép xóa tài khoản Customer
    const user = await User.findById(id).session(session);

    if (!user) {
      return res.status(404).json({
        message: "Không tìm thấy người dùng"
      });
    }

    if (user.role !== "customer") {
      return res.status(403).json({
        message: "Chỉ được phép xóa tài khoản khách hàng"
      });
    }

    const customerId = user._id;

    let deletedCounts = {
      vehicles: 0,
      bookings: 0,
      payments: 0,
      reviews: 0,
      notifications: 0,
      users: 0
    };

    // Sử dụng Transaction để đảm bảo xóa đồng bộ
    await session.withTransaction(async () => {

      // 1. Lấy toàn bộ lịch đặt của khách hàng
      const bookings = await Booking.find({
        user: customerId
      })
        .select("_id")
        .session(session);

      const bookingIds = bookings.map(
        (booking) => booking._id
      );

      // 2. Xóa thanh toán liên quan
      const paymentResult = await Payment.deleteMany({
        $or: [
          { user: customerId },
          { booking: { $in: bookingIds } }
        ]
      }).session(session);

      deletedCounts.payments = paymentResult.deletedCount;

      // 3. Xóa đánh giá của khách hàng
      // Bao gồm đánh giá liên quan đến các lịch đặt của khách hàng
      const reviewResult = await Review.deleteMany({
        $or: [
          { user: customerId },
          { booking: { $in: bookingIds } }
        ]
      }).session(session);

      deletedCounts.reviews = reviewResult.deletedCount;

      // 4. Xóa thông báo gửi đến khách hàng
      // Không xóa thông báo gửi cho Admin
      const notificationResult = await Notification.deleteMany({
        recipient: customerId
      }).session(session);

      deletedCounts.notifications =
        notificationResult.deletedCount;

      // 5. Xóa lịch đặt của khách hàng
      const bookingResult = await Booking.deleteMany({
        user: customerId
      }).session(session);

      deletedCounts.bookings = bookingResult.deletedCount;

      // 6. Xóa toàn bộ xe của khách hàng
      const vehicleResult = await Vehicle.deleteMany({
        user: customerId
      }).session(session);

      deletedCounts.vehicles = vehicleResult.deletedCount;

      // 7. Cuối cùng xóa tài khoản khách hàng
      const userResult = await User.deleteOne({
        _id: customerId,
        role: "customer"
      }).session(session);

      deletedCounts.users = userResult.deletedCount;

      if (deletedCounts.users !== 1) {
        throw new Error(
          "Không thể xóa tài khoản khách hàng"
        );
      }
    });

    return res.status(200).json({
      success: true,
      message: "Đã xóa tài khoản khách hàng và toàn bộ dữ liệu liên quan thành công",
      deletedData: deletedCounts
    });

  } catch (error) {
    console.error("DELETE CUSTOMER CASCADE ERROR:", error);

    return res.status(500).json({
      success: false,
      message: "Lỗi xóa tài khoản và dữ liệu liên quan",
      error: error.message
    });

  } finally {
    await session.endSession();
  }
};


// 8. ĐỔI MẬT KHẨU CÁ NHÂN
exports.changePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
      confirmPassword
    } = req.body;

    if (
      !currentPassword ||
      !newPassword ||
      !confirmPassword
    ) {
      return res.status(400).json({
        message: "Vui lòng nhập đầy đủ thông tin mật khẩu"
      });
    }

    if (
      typeof currentPassword !== "string" ||
      typeof newPassword !== "string" ||
      typeof confirmPassword !== "string"
    ) {
      return res.status(400).json({
        message: "Dữ liệu mật khẩu không hợp lệ"
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "Mật khẩu mới phải có ít nhất 8 ký tự"
      });
    }

    if (newPassword !== confirmPassword) {
      return res.status(400).json({
        message: "Mật khẩu xác nhận không khớp"
      });
    }

    if (currentPassword === newPassword) {
      return res.status(400).json({
        message: "Mật khẩu mới phải khác mật khẩu hiện tại"
      });
    }

    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        message: "Không tìm thấy tài khoản"
      });
    }

    const isMatch = await bcrypt.compare(
      currentPassword,
      user.password
    );

    if (!isMatch) {
      return res.status(400).json({
        message: "Mật khẩu hiện tại không chính xác"
      });
    }

    user.password = await bcrypt.hash(newPassword, 10);

    await user.save();

    return res.status(200).json({
      message: "Đổi mật khẩu thành công"
    });
  } catch (error) {
    return res.status(500).json({
      message: "Lỗi đổi mật khẩu",
      error: error.message
    });
  }
};
