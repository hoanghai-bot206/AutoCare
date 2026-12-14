
const mongoose = require("mongoose");

const Booking = require("../models/Booking");
const Vehicle = require("../models/Vehicle");
const Service = require("../models/Service");
const Payment = require("../models/Payment");
const Review = require("../models/Review");
const User = require("../models/User");
const Notification = require("../models/Notification");

const { sendNotification } = require("../sockets/notificationSocket");

// ============================================
// KIỂM TRA OBJECT ID
// ============================================
const validId = (id) => mongoose.Types.ObjectId.isValid(id);

// ============================================
// TẠO VÀ GỬI THÔNG BÁO
// ============================================
const createAndSendNotification = async ({
    recipient,
    title,
    message,
    type = "booking",
    link = "/notifications"
}) => {
    try {
        const notification = await Notification.create({
            recipient,
            title,
            message,
            type,
            link
        });

        sendNotification(
            recipient.toString(),
            notification.toObject()
        );

        return notification;
    } catch (error) {
        console.error("Create notification error:", error.message);
        return null;
    }
};

// ============================================
// GỬI THÔNG BÁO CHO TẤT CẢ ADMIN
// ============================================
const notifyAdmins = async ({ title, message, link }) => {
    try {
        const admins = await User.find({
            role: "admin"
        }).select("_id");

        for (const admin of admins) {
            await createAndSendNotification({
                recipient: admin._id,
                title,
                message,
                type: "booking",
                link
            });
        }
    } catch (error) {
        console.error("Notify admins error:", error.message);
    }
};

// ============================================
// POPULATE THÔNG TIN BOOKING
// ============================================
const populateBooking = (query) => {
    return query
        .populate("user", "name email phone")
        .populate("vehicle")
        .populate("service");
};

// ============================================
// 1. CUSTOMER TẠO LỊCH ĐẶT
// POST /api/bookings
// ============================================
exports.createBooking = async (req, res) => {
    try {
        const {
            vehicle,
            service,
            bookingDate,
            bookingTime,
            note
        } = req.body;

        // Kiểm tra dữ liệu bắt buộc
        if (!vehicle || !service || !bookingDate || !bookingTime) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ thông tin đặt lịch."
            });
        }

        // Kiểm tra ID
        if (!validId(vehicle) || !validId(service)) {
            return res.status(400).json({
                success: false,
                message: "ID xe hoặc dịch vụ không hợp lệ."
            });
        }

        // Kiểm tra định dạng giờ
        if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(bookingTime)) {
            return res.status(400).json({
                success: false,
                message: "Giờ đặt lịch không đúng định dạng HH:mm."
            });
        }

        // Kiểm tra ngày
        const date = new Date(bookingDate);

        if (Number.isNaN(date.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Ngày đặt lịch không hợp lệ."
            });
        }

        // Không cho đặt lịch trong quá khứ
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const selectedDate = new Date(date);
        selectedDate.setHours(0, 0, 0, 0);

        if (selectedDate < today) {
            return res.status(400).json({
                success: false,
                message: "Không thể đặt lịch trong quá khứ."
            });
        }

        // Kiểm tra ghi chú
        if (note !== undefined && typeof note !== "string") {
            return res.status(400).json({
                success: false,
                message: "Ghi chú không hợp lệ."
            });
        }

        if (note && note.length > 500) {
            return res.status(400).json({
                success: false,
                message: "Ghi chú không được vượt quá 500 ký tự."
            });
        }

        // Kiểm tra xe có tồn tại và thuộc Customer
        const vehicleData = await Vehicle.findOne({
            _id: vehicle,
            user: req.user._id
        });

        if (!vehicleData) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy xe hoặc xe không thuộc tài khoản của bạn."
            });
        }

        // Kiểm tra dịch vụ
        const serviceData = await Service.findById(service);

        if (!serviceData) {
            return res.status(404).json({
                success: false,
                message: "Dịch vụ không tồn tại."
            });
        }

        if (serviceData.status !== "active") {
            return res.status(400).json({
                success: false,
                message: "Dịch vụ hiện không hoạt động."
            });
        }

        // Tạo Booking
        // totalPrice lấy trực tiếp từ giá dịch vụ
        const booking = await Booking.create({
            user: req.user._id,
            vehicle: vehicleData._id,
            service: serviceData._id,
            bookingDate: date,
            bookingTime,
            note: note || "",
            totalPrice: serviceData.price
        });

        const populatedBooking = await populateBooking(
            Booking.findById(booking._id)
        );

        // Thông báo cho Admin
        await notifyAdmins({
            title: "Có lịch đặt mới",
            message: `${req.user.name} vừa đặt lịch dịch vụ ${serviceData.name}.`,
            link: "/notifications"
        });

        return res.status(201).json({
            success: true,
            message: "Đặt lịch thành công.",
            booking: populatedBooking
        });

    } catch (error) {
        console.error("Create booking error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Không thể tạo lịch đặt."
        });
    }
};

// ============================================
// 2. CUSTOMER XEM LỊCH ĐẶT CỦA MÌNH
// GET /api/bookings/my
// ============================================
exports.getMyBookings = async (req, res) => {
    try {
        const bookings = await populateBooking(
            Booking.find({
                user: req.user._id
            }).sort({ createdAt: -1 })
        );

        return res.status(200).json({
            success: true,
            total: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get my bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Không thể lấy danh sách lịch đặt."
        });
    }
};

// ============================================
// 3. ADMIN XEM TẤT CẢ LỊCH ĐẶT
// GET /api/bookings
// ============================================
exports.getAllBookings = async (req, res) => {
    try {
        const bookings = await populateBooking(
            Booking.find().sort({ createdAt: -1 })
        );

        return res.status(200).json({
            success: true,
            total: bookings.length,
            bookings
        });

    } catch (error) {
        console.error("Get all bookings error:", error);

        return res.status(500).json({
            success: false,
            message: "Không thể lấy danh sách lịch đặt."
        });
    }
};

// ============================================
// 4. XEM CHI TIẾT BOOKING
// GET /api/bookings/:id
// ============================================
exports.getBookingById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID lịch đặt không hợp lệ."
            });
        }

        const booking = await populateBooking(
            Booking.findById(id)
        );

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy lịch đặt."
            });
        }

        const isAdmin = req.user.role === "admin";
        const isOwner = booking.user._id.toString() === req.user._id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền xem lịch đặt này."
            });
        }

        return res.status(200).json({
            success: true,
            booking
        });

    } catch (error) {
        console.error("Get booking by ID error:", error);

        return res.status(500).json({
            success: false,
            message: "Không thể lấy thông tin lịch đặt."
        });
    }
};

// ============================================
// 5. CUSTOMER / ADMIN CẬP NHẬT BOOKING
// PUT /api/bookings/:id
// ============================================
exports.updateBooking = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            bookingDate,
            bookingTime,
            note
        } = req.body;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID lịch đặt không hợp lệ."
            });
        }

        const booking = await Booking.findById(id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy lịch đặt."
            });
        }

        const isAdmin = req.user.role === "admin";
        const isOwner = booking.user.toString() === req.user._id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền cập nhật lịch đặt này."
            });
        }

        // Customer chỉ được sửa lịch đang chờ
        if (!isAdmin && booking.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Chỉ có thể chỉnh sửa lịch đặt đang chờ xác nhận."
            });
        }

        // Kiểm tra ngày nếu có cập nhật
        if (bookingDate !== undefined) {
            const date = new Date(bookingDate);

            if (Number.isNaN(date.getTime())) {
                return res.status(400).json({
                    success: false,
                    message: "Ngày đặt lịch không hợp lệ."
                });
            }

            const today = new Date();
            today.setHours(0, 0, 0, 0);

            const selectedDate = new Date(date);
            selectedDate.setHours(0, 0, 0, 0);

            if (selectedDate < today) {
                return res.status(400).json({
                    success: false,
                    message: "Không thể đặt lịch trong quá khứ."
                });
            }

            booking.bookingDate = date;
        }

        // Kiểm tra giờ nếu có cập nhật
        if (bookingTime !== undefined) {
            if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(bookingTime)) {
                return res.status(400).json({
                    success: false,
                    message: "Giờ đặt lịch không đúng định dạng HH:mm."
                });
            }

            booking.bookingTime = bookingTime;
        }

        // Kiểm tra ghi chú nếu có cập nhật
        if (note !== undefined) {
            if (typeof note !== "string" || note.length > 500) {
                return res.status(400).json({
                    success: false,
                    message: "Ghi chú không hợp lệ hoặc vượt quá 500 ký tự."
                });
            }

            booking.note = note;
        }

        await booking.save();

        // Nếu Admin cập nhật thì thông báo cho Customer
        if (isAdmin) {
            await createAndSendNotification({
                recipient: booking.user,
                title: "Lịch đặt được cập nhật",
                message: "Admin đã cập nhật thông tin lịch đặt của bạn.",
                type: "booking",
                link: "/notifications"
            });
        }

        const updatedBooking = await populateBooking(
            Booking.findById(booking._id)
        );

        return res.status(200).json({
            success: true,
            message: "Cập nhật lịch thành công.",
            booking: updatedBooking
        });

    } catch (error) {
        console.error("Update booking error:", error);

        return res.status(400).json({
            success: false,
            message: error.message || "Không thể cập nhật lịch đặt."
        });
    }
};

// ============================================
// 6. CUSTOMER / ADMIN HỦY BOOKING
// PATCH /api/bookings/:id/cancel
// ============================================
exports.cancelBooking = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID lịch đặt không hợp lệ."
            });
        }

        const booking = await Booking.findById(id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy lịch đặt."
            });
        }

        const isAdmin = req.user.role === "admin";
        const isOwner = booking.user.toString() === req.user._id.toString();

        if (!isAdmin && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền hủy lịch đặt này."
            });
        }

        if (["completed", "cancelled", "inProgress"].includes(booking.status)) {
            return res.status(400).json({
                success: false,
                message: "Không thể hủy lịch đặt ở trạng thái hiện tại."
            });
        }

        booking.status = "cancelled";
        await booking.save();

        // Admin hủy: thông báo cho Customer
        if (isAdmin) {
            await createAndSendNotification({
                recipient: booking.user,
                title: "Lịch đặt đã bị hủy",
                message: "Admin đã hủy lịch đặt của bạn.",
                type: "booking",
                link: "/notifications"
            });
        } else {
            // Customer hủy: thông báo cho Admin
            await notifyAdmins({
                title: "Khách hàng đã hủy lịch",
                message: `${req.user.name} vừa hủy một lịch đặt.`,
                link: "/notifications"
            });
        }

        const cancelledBooking = await populateBooking(
            Booking.findById(booking._id)
        );

        return res.status(200).json({
            success: true,
            message: "Hủy lịch đặt thành công.",
            booking: cancelledBooking
        });

    } catch (error) {
        console.error("Cancel booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Không thể hủy lịch đặt."
        });
    }
};

// ============================================
// 7. ADMIN CẬP NHẬT TRẠNG THÁI BOOKING
// PATCH /api/bookings/:id/status
// ============================================
exports.updateBookingStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID lịch đặt không hợp lệ."
            });
        }

        const validStatuses = [
            "pending",
            "confirmed",
            "inProgress",
            "completed",
            "cancelled"
        ];

        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Trạng thái lịch đặt không hợp lệ."
            });
        }

        const booking = await Booking.findById(id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy lịch đặt."
            });
        }

        // Quy định chuyển trạng thái
        const allowedTransitions = {
            pending: ["confirmed", "cancelled"],
            confirmed: ["inProgress", "cancelled"],
            inProgress: ["completed"],
            completed: [],
            cancelled: []
        };

        if (!allowedTransitions[booking.status].includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Không thể chuyển từ ${booking.status} sang ${status}.`
            });
        }

        booking.status = status;
        await booking.save();

        const statusMessages = {
            confirmed: "Lịch đặt của bạn đã được xác nhận.",
            inProgress: "Dịch vụ xe của bạn đang được thực hiện.",
            completed: "Dịch vụ xe của bạn đã hoàn thành.",
            cancelled: "Lịch đặt của bạn đã bị hủy."
        };

        // Thông báo trạng thái mới cho Customer
        await createAndSendNotification({
            recipient: booking.user,
            title: "Cập nhật trạng thái lịch đặt",
            message: statusMessages[status],
            type: "booking",
            link: "/notifications"
        });

        const updatedBooking = await populateBooking(
            Booking.findById(booking._id)
        );

        return res.status(200).json({
            success: true,
            message: "Cập nhật trạng thái lịch đặt thành công.",
            booking: updatedBooking
        });

    } catch (error) {
        console.error("Update booking status error:", error);

        return res.status(500).json({
            success: false,
            message: "Không thể cập nhật trạng thái lịch đặt."
        });
    }
};

// ============================================
// 8. ADMIN XÓA BOOKING VÀ DỮ LIỆU LIÊN QUAN
// DELETE /api/bookings/:id
// ============================================
exports.deleteBooking = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID lịch đặt không hợp lệ."
            });
        }

        const booking = await Booking.findById(id);

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy lịch đặt."
            });
        }

        // Thông báo cho Customer trước khi xóa
        await createAndSendNotification({
            recipient: booking.user,
            title: "Lịch đặt đã bị xóa",
            message: "Lịch đặt của bạn đã được Admin xóa khỏi hệ thống.",
            type: "booking",
            link: "/notifications"
        });

        // Xóa Payment liên kết với Booking
        await Payment.deleteMany({
            booking: booking._id
        });

        // Xóa Review liên kết với Booking
        await Review.deleteMany({
            booking: booking._id
        });

        // Xóa Booking
        await Booking.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Đã xóa lịch đặt và các dữ liệu liên quan thành công."
        });

    } catch (error) {
        console.error("Delete booking error:", error);

        return res.status(500).json({
            success: false,
            message: "Không thể xóa lịch đặt."
        });
    }
};
