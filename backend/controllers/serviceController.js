
const mongoose = require("mongoose");

const Service = require("../models/Service");
const User = require("../models/User");
const Notification = require("../models/Notification");

const { sendNotification } = require("../sockets/notificationSocket");

// ======================================
// KIỂM TRA OBJECT ID
// ======================================
const validId = (id) => mongoose.isValidObjectId(id);

// ======================================
// TẠO VÀ GỬI THÔNG BÁO
// ======================================
const createAndSendNotification = async ({
    recipient,
    title,
    message,
    type = "service",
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
        console.error("Create service notification error:", error.message);
        return null;
    }
};

// ======================================
// GỬI THÔNG BÁO CHO TẤT CẢ CUSTOMER
// ======================================
const notifyCustomers = async ({ title, message, link }) => {
    try {
        const customers = await User.find({
            role: "customer"
        }).select("_id");

        await Promise.all(
            customers.map((customer) =>
                createAndSendNotification({
                    recipient: customer._id,
                    title,
                    message,
                    type: "service",
                    link
                })
            )
        );

    } catch (error) {
        console.error("Notify customers error:", error.message);
    }
};

// ======================================
// 1. GET: LẤY DANH SÁCH DỊCH VỤ
// GET /api/services
// ======================================
exports.getServices = async (req, res) => {
    try {
        const filter = {};

        // Customer chỉ xem dịch vụ đang hoạt động
        if (req.user?.role !== "admin") {
            filter.status = "active";
        }

        const services = await Service.find(filter)
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Lấy danh sách dịch vụ thành công.",
            total: services.length,
            services
        });

    } catch (error) {
        console.error("Get services error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi lấy danh sách dịch vụ.",
            error: error.message
        });
    }
};

// ======================================
// 2. GET: LẤY CHI TIẾT DỊCH VỤ
// GET /api/services/:id
// ======================================
exports.getServiceById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID dịch vụ không hợp lệ."
            });
        }

        const service = await Service.findById(id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy dịch vụ."
            });
        }

        if (
            service.status !== "active" &&
            req.user?.role !== "admin"
        ) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy dịch vụ."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Lấy thông tin dịch vụ thành công.",
            service
        });

    } catch (error) {
        console.error("Get service by ID error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi lấy chi tiết dịch vụ.",
            error: error.message
        });
    }
};

// ======================================
// 3. POST: ADMIN THÊM DỊCH VỤ
// POST /api/services
// ======================================
exports.createService = async (req, res) => {
    try {
        const {
            name,
            description,
            price,
            duration,
            category,
            image,
            status
        } = req.body;

        if (
            !name ||
            !description ||
            price === undefined ||
            !duration ||
            !category
        ) {
            return res.status(400).json({
                success: false,
                message: "Vui lòng nhập đầy đủ thông tin dịch vụ."
            });
        }

        if (
            !Number.isFinite(price) ||
            !Number.isInteger(duration) ||
            price < 0 ||
            duration < 1
        ) {
            return res.status(400).json({
                success: false,
                message: "Giá hoặc thời gian dịch vụ không hợp lệ."
            });
        }

        if (
            status !== undefined &&
            !["active", "inactive"].includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Trạng thái dịch vụ không hợp lệ."
            });
        }

        const service = await Service.create({
            name,
            description,
            price,
            duration,
            category,
            image,
            status
        });

        // Chỉ thông báo Customer khi dịch vụ được tạo ở trạng thái active
        if (service.status === "active") {
            await notifyCustomers({
                title: "Dịch vụ mới",
                message: `Auto Care vừa ra mắt dịch vụ ${service.name}. Giá dịch vụ: ${service.price.toLocaleString("vi-VN")} VNĐ.`,
                link: "/notifications"
            });
        }

        return res.status(201).json({
            success: true,
            message: "Thêm dịch vụ thành công.",
            service
        });

    } catch (error) {
        console.error("Create service error:", error);

        return res.status(400).json({
            success: false,
            message: "Không thể thêm dịch vụ.",
            error: error.message
        });
    }
};

// ======================================
// 4. PUT: ADMIN CẬP NHẬT DỊCH VỤ
// PUT /api/services/:id
// ======================================
exports.updateService = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID dịch vụ không hợp lệ."
            });
        }

        const allowedFields = [
            "name",
            "description",
            "price",
            "duration",
            "category",
            "image",
            "status"
        ];

        const updateData = {};

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                updateData[field] = req.body[field];
            }
        }

        if (Object.keys(updateData).length === 0) {
            return res.status(400).json({
                success: false,
                message: "Không có dữ liệu cần cập nhật."
            });
        }

        if (
            updateData.price !== undefined &&
            (
                !Number.isFinite(updateData.price) ||
                updateData.price < 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Giá dịch vụ không hợp lệ."
            });
        }

        if (
            updateData.duration !== undefined &&
            (
                !Number.isInteger(updateData.duration) ||
                updateData.duration < 1
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Thời gian dịch vụ không hợp lệ."
            });
        }

        if (
            updateData.status !== undefined &&
            !["active", "inactive"].includes(updateData.status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Trạng thái dịch vụ không hợp lệ."
            });
        }

        // Lấy dữ liệu cũ để so sánh
        const oldService = await Service.findById(id);

        if (!oldService) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy dịch vụ."
            });
        }

        const oldPrice = oldService.price;
        const oldStatus = oldService.status;

        const service = await Service.findByIdAndUpdate(
            id,
            updateData,
            {
                new: true,
                runValidators: true
            }
        );

        // Chỉ thông báo khi có thay đổi đáng chú ý
        if (
            oldStatus === "active" &&
            service.status === "inactive"
        ) {
            await notifyCustomers({
                title: "Dịch vụ tạm ngưng",
                message: `Dịch vụ ${service.name} hiện đã tạm ngưng hoạt động.`,
                link: "/notifications"
            });

        } else if (
            oldStatus === "inactive" &&
            service.status === "active"
        ) {
            await notifyCustomers({
                title: "Dịch vụ đã hoạt động trở lại",
                message: `Dịch vụ ${service.name} đã được Auto Care kích hoạt lại.`,
                link: "/notifications"
            });

        } else if (
            service.status === "active" &&
            oldStatus === "active"
        ) {
            if (
                updateData.price !== undefined &&
                oldPrice !== service.price
            ) {
                await notifyCustomers({
                    title: "Giá dịch vụ thay đổi",
                    message: `Giá dịch vụ ${service.name} đã thay đổi từ ${oldPrice.toLocaleString("vi-VN")} VNĐ thành ${service.price.toLocaleString("vi-VN")} VNĐ.`,
                    link: "/notifications"
                });

            } else if (
                ["name", "description", "duration", "category"].some(
                    (field) =>
                        updateData[field] !== undefined &&
                        String(oldService[field]) !== String(service[field])
                )
            ) {
                await notifyCustomers({
                    title: "Thông tin dịch vụ được cập nhật",
                    message: `Thông tin dịch vụ ${service.name} vừa được Auto Care cập nhật.`,
                    link: "/notifications"
                });
            }
        }

        return res.status(200).json({
            success: true,
            message: "Cập nhật dịch vụ thành công.",
            service
        });

    } catch (error) {
        console.error("Update service error:", error);

        return res.status(400).json({
            success: false,
            message: "Không thể cập nhật dịch vụ.",
            error: error.message
        });
    }
};

// ======================================
// 5. DELETE: ADMIN XÓA DỊCH VỤ
// DELETE /api/services/:id
// ======================================
exports.deleteService = async (req, res) => {
    try {
        const { id } = req.params;

        if (!validId(id)) {
            return res.status(400).json({
                success: false,
                message: "ID dịch vụ không hợp lệ."
            });
        }

        const service = await Service.findById(id);

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Không tìm thấy dịch vụ."
            });
        }

        // Thông báo cho Customer trước khi xóa
        if (service.status === "active") {
            await notifyCustomers({
                title: "Dịch vụ đã bị xóa",
                message: `Dịch vụ ${service.name} đã được gỡ khỏi hệ thống Auto Care.`,
                link: "/notifications"
            });
        }

        await Service.findByIdAndDelete(id);

        return res.status(200).json({
            success: true,
            message: "Xóa dịch vụ thành công."
        });

    } catch (error) {
        console.error("Delete service error:", error);

        return res.status(500).json({
            success: false,
            message: "Lỗi xóa dịch vụ.",
            error: error.message
        });
    }
};
