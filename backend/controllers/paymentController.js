
const mongoose = require("mongoose");

const Payment = require("../models/Payment");
const Booking = require("../models/Booking");
const User = require("../models/User");
const Notification = require("../models/Notification");

const { sendNotification } = require("../sockets/notificationSocket");

const validId = (id) => mongoose.isValidObjectId(id);

// ======================================
// TẠO VÀ GỬI THÔNG BÁO
// ======================================
const createAndSendNotification = async ({
    recipient,
    title,
    message,
    type = "payment",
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
        console.error("Create payment notification error:", error.message);
        return null;
    }
};

// ======================================
// GỬI THÔNG BÁO CHO TẤT CẢ ADMIN
// ======================================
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
                type: "payment",
                link
            });
        }
    } catch (error) {
        console.error("Notify payment admins error:", error.message);
    }
};

// ======================================
// POPULATE THÔNG TIN PAYMENT
// ======================================
const populatePayment = (query) => {
    return query
        .populate({
            path: "booking",
            populate: [
                { path: "vehicle" },
                { path: "service" }
            ]
        })
        .populate("user", "name email");
};

// ======================================
// 1. CUSTOMER TẠO THANH TOÁN
// POST /api/payments
// ======================================
exports.createPayment = async (req, res) => {
    try {
        const { bookingId, method, note } = req.body;

        if (!bookingId || !method) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập bookingId và phương thức thanh toán."
            });
        }

        if (!validId(bookingId)) {
            return res.status(400).json({
                success: false,
                message: "ID Booking không hợp lệ."
            });
        }

        if (!["cash", "bank"].includes(method)) {
            return res.status(400).json({
                success: false,
                message: "Phương thức thanh toán không hợp lệ."
            });
        }

        if (note !== undefined &&
            (typeof note !== "string" || note.length > 500)) {
            return res.status(400).json({
                success: false,
                message: "Ghi chú không hợp lệ hoặc vượt quá 500 ký tự."
            });
        }

        // Kiểm tra Booking thuộc Customer
        const booking = await Booking.findOne({
            _id: bookingId,
            user: req.user._id
        });

        if (!booking) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy lịch đặt của bạn."
            });
        }

        // Không cho thanh toán Booking đã hủy
        if (booking.status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Không thể thanh toán lịch đã bị hủy."
            });
        }

        // Kiểm tra số tiền
        if (
            typeof booking.totalPrice !== "number" ||
            booking.totalPrice <= 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Số tiền Booking không hợp lệ."
            });
        }

        // Kiểm tra Booking đã có Payment chưa
        const existingPayment = await Payment.findOne({
            booking: bookingId
        });

        if (existingPayment) {
            return res.status(409).json({
                success: false,
                message: "Booking này đã có thông tin thanh toán.",
                payment: existingPayment
            });
        }

        // Tạo Payment
        const payment = await Payment.create({
            booking: bookingId,
            user: req.user._id,
            amount: booking.totalPrice,
            method,
            note: note || "",
            status: "pending"
        });

        const result = await populatePayment(
            Payment.findById(payment._id)
        );

        // Thông báo cho Admin
        const customerName = req.user.name || "Khách hàng";

        await notifyAdmins({
            title: "Có yêu cầu thanh toán mới",
            message: `${customerName} vừa tạo yêu cầu thanh toán ${payment.amount.toLocaleString("vi-VN")} VNĐ.`,
            link: "/notifications"
        });

        return res.status(201).json({
            success: true,
            message: "Tạo yêu cầu thanh toán thành công.",
            payment: result
        });

    } catch (error) {
        console.error("Create payment error:", error);

        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "Booking này đã có thông tin thanh toán."
            });
        }

        return res.status(500).json({
            success: false,
            message: error.message || "Không thể tạo thanh toán."
        });
    }
};

// ======================================
// 2. CUSTOMER XEM THANH TOÁN CỦA MÌNH
// GET /api/payments/my
// ======================================
exports.getMyPayments = async (req, res) => {
    try {
        const payments = await populatePayment(
            Payment.find({
                user: req.user._id
            }).sort({ createdAt: -1 })
        );

        return res.status(200).json({
            success: true,
            message: "Lấy lịch sử thanh toán thành công.",
            total: payments.length,
            payments
        });

    } catch (error) {
        console.error("Get my payments error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================
// 3. ADMIN XEM TẤT CẢ THANH TOÁN
// GET /api/payments
// ======================================
exports.getAllPayments = async (req, res) => {
    try {
        const payments = await populatePayment(
            Payment.find().sort({ createdAt: -1 })
        );

        return res.status(200).json({
            success: true,
            message: "Lấy danh sách thanh toán thành công.",
            total: payments.length,
            payments
        });

    } catch (error) {
        console.error("Get all payments error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================
// 4. XEM CHI TIẾT THANH TOÁN
// GET /api/payments/:id
// ======================================
exports.getPaymentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID thanh toán không hợp lệ."
            });
        }

        const payment = await populatePayment(
            Payment.findById(id)
        );

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy thanh toán."
            });
        }

        const isOwner =
            payment.user._id.toString() === req.user._id.toString();

        if (req.user.role !== "admin" && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "Bạn không có quyền xem thanh toán này."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Lấy thông tin thanh toán thành công.",
            payment
        });

    } catch (error) {
        console.error("Get payment by ID error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// ======================================
// 5. ADMIN CẬP NHẬT TRẠNG THÁI THANH TOÁN
// PATCH /api/payments/:id/status
// ======================================
exports.updatePaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, transactionCode, note } = req.body;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID thanh toán không hợp lệ."
            });
        }

        const allowedStatuses = [
            "paid",
            "failed",
            "refunded"
        ];

        if (!allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Trạng thái thanh toán không hợp lệ."
            });
        }

        const payment = await Payment.findById(id);

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy thanh toán."
            });
        }

        // Quy tắc chuyển trạng thái
        const transitions = {
            pending: ["paid", "failed"],
            paid: ["refunded"],
            failed: [],
            refunded: []
        };

        if (!transitions[payment.status].includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Không thể chuyển từ ${payment.status} sang ${status}.`
            });
        }

        // Kiểm tra transactionCode
        if (
            transactionCode !== undefined &&
            typeof transactionCode !== "string"
        ) {
            return res.status(400).json({
                success: false,
                message: "Mã giao dịch không hợp lệ."
            });
        }

        // Kiểm tra note
        if (
            note !== undefined &&
            (typeof note !== "string" || note.length > 500)
        ) {
            return res.status(400).json({
                success: false,
                message: "Ghi chú không hợp lệ hoặc vượt quá 500 ký tự."
            });
        }

        const oldStatus = payment.status;

        payment.status = status;

        if (status === "paid") {
            payment.paidAt = new Date();
        }

        if (status === "refunded") {
            payment.paidAt = null;
        }

        if (transactionCode !== undefined) {
            payment.transactionCode = transactionCode;
        }

        if (note !== undefined) {
            payment.note = note;
        }

        await payment.save();

        // Nội dung thông báo theo trạng thái
        const paymentMessages = {
            paid: {
                title: "Thanh toán thành công",
                message: `Thanh toán ${payment.amount.toLocaleString("vi-VN")} VNĐ của bạn đã được xác nhận thành công.`
            },
            failed: {
                title: "Thanh toán thất bại",
                message: "Yêu cầu thanh toán của bạn đã bị đánh dấu thất bại. Vui lòng liên hệ Admin nếu cần hỗ trợ."
            },
            refunded: {
                title: "Thanh toán đã được hoàn tiền",
                message: `Khoản thanh toán ${payment.amount.toLocaleString("vi-VN")} VNĐ của bạn đã được cập nhật trạng thái hoàn tiền.`
            }
        };

        const notification = paymentMessages[status];

        // Gửi thông báo cho Customer
        await createAndSendNotification({
            recipient: payment.user,
            title: notification.title,
            message: notification.message,
            type: "payment",
            link: "/notifications"
        });

        const result = await populatePayment(
            Payment.findById(payment._id)
        );

        return res.status(200).json({
            success: true,
            message: "Cập nhật thanh toán thành công.",
            oldStatus,
            newStatus: status,
            payment: result
        });

    } catch (error) {
        console.error("Update payment status error:", error);

        return res.status(500).json({
            success: false,
            message: error.message || "Không thể cập nhật thanh toán."
        });
    }
};
