
const mongoose = require("mongoose");

const Review = require("../models/Review");
const Booking = require("../models/Booking");
const User = require("../models/User");
const Notification = require("../models/Notification");
const { sendNotification } = require("../sockets/notificationSocket");

// Gửi thông báo đến tất cả Admin
const notifyAdmins = async (title, message) => {
    try {
        const admins = await User.find({
            role: "admin"
        }).select("_id");

        await Promise.all(
            admins.map(async (admin) => {
                try {
                    const notification = await Notification.create({
                        recipient: admin._id,
                        title,
                        message,
                        type: "review",
                        link: "/notifications"
                    });

                    sendNotification(
                        admin._id.toString(),
                        notification
                    );
                } catch (error) {
                    console.error(
                        "Create review notification error:",
                        error.message
                    );
                }
            })
        );
    } catch (error) {
        console.error("Notify admins error:", error.message);
    }
};

// Tạo đánh giá
const createReview = async (req, res) => {
    try {
        const { bookingId, rating, comment } = req.body;

        if (!mongoose.isValidObjectId(bookingId)) {
            return res.status(400).json({
                message: "Booking ID không hợp lệ"
            });
        }

        const score = Number(rating);

        if (!Number.isInteger(score) || score < 1 || score > 5) {
            return res.status(400).json({
                message: "Điểm đánh giá phải là số nguyên từ 1 đến 5"
            });
        }

        if (typeof comment !== "string" || !comment.trim()) {
            return res.status(400).json({
                message: "Vui lòng nhập nội dung đánh giá"
            });
        }

        // Tìm lịch đặt của Customer
        const booking = await Booking.findOne({
            _id: bookingId,
            user: req.user._id
        }).populate("service");

        if (!booking) {
            return res.status(404).json({
                message: "Không tìm thấy lịch đặt của bạn"
            });
        }

        // Chỉ được đánh giá khi hoàn thành dịch vụ
        if (booking.status !== "completed") {
            return res.status(400).json({
                message: "Bạn chỉ được đánh giá khi dịch vụ đã hoàn thành"
            });
        }

        // Kiểm tra đã đánh giá chưa
        const existingReview = await Review.findOne({
            booking: bookingId
        });

        if (existingReview) {
            return res.status(400).json({
                message: "Lịch đặt này đã được đánh giá"
            });
        }

        const review = await Review.create({
            booking: bookingId,
            user: req.user._id,
            rating: score,
            comment: comment.trim()
        });

        const result = await Review.findById(review._id)
            .populate("user", "name email")
            .populate({
                path: "booking",
                populate: [
                    { path: "vehicle" },
                    { path: "service" }
                ]
            });

        // Thông báo Admin
        await notifyAdmins(
            "Có đánh giá mới",
            `${req.user.name} vừa đánh giá ${
                booking.service?.name || "dịch vụ"
            } với ${score}/5 sao.`
        );

        return res.status(201).json({
            message: "Đánh giá thành công",
            review: result
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "Lịch đặt này đã được đánh giá"
            });
        }

        console.error("Create review error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};

// Lấy tất cả đánh giá
const getAllReviews = async (req, res) => {
    try {
        const reviews = await Review.find()
            .populate("user", "name email")
            .populate({
                path: "booking",
                populate: [
                    { path: "vehicle" },
                    { path: "service" }
                ]
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Lấy danh sách đánh giá thành công",
            total: reviews.length,
            reviews
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// Lấy đánh giá của Customer đang đăng nhập
const getMyReviews = async (req, res) => {
    try {
        const reviews = await Review.find({
            user: req.user._id
        })
            .populate("user", "name email")
            .populate({
                path: "booking",
                populate: [
                    { path: "vehicle" },
                    { path: "service" }
                ]
            })
            .sort({ createdAt: -1 });

        return res.status(200).json({
            message: "Lấy đánh giá của tôi thành công",
            total: reviews.length,
            reviews
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// Lấy đánh giá theo ID
const getReviewById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Review ID không hợp lệ"
            });
        }

        const review = await Review.findById(id)
            .populate("user", "name email")
            .populate({
                path: "booking",
                populate: [
                    { path: "vehicle" },
                    { path: "service" }
                ]
            });

        if (!review) {
            return res.status(404).json({
                message: "Không tìm thấy đánh giá"
            });
        }

        return res.status(200).json({
            message: "Lấy đánh giá thành công",
            review
        });

    } catch (error) {
        return res.status(500).json({
            message: error.message
        });
    }
};

// Cập nhật đánh giá
const updateReview = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating, comment } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Review ID không hợp lệ"
            });
        }

        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({
                message: "Không tìm thấy đánh giá"
            });
        }

        if (review.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "Bạn không có quyền sửa đánh giá này"
            });
        }

        if (rating !== undefined) {
            const score = Number(rating);

            if (!Number.isInteger(score) || score < 1 || score > 5) {
                return res.status(400).json({
                    message: "Điểm đánh giá phải là số nguyên từ 1 đến 5"
                });
            }

            review.rating = score;
        }

        if (comment !== undefined) {
            if (
                typeof comment !== "string" ||
                !comment.trim()
            ) {
                return res.status(400).json({
                    message: "Nội dung đánh giá không được để trống"
                });
            }

            review.comment = comment.trim();
        }

        await review.save();

        const booking = await Booking.findById(review.booking)
            .populate("service");

        await notifyAdmins(
            "Đánh giá được cập nhật",
            `${req.user.name} vừa cập nhật đánh giá ${
                booking?.service?.name || "dịch vụ"
            }.`
        );

        return res.status(200).json({
            message: "Cập nhật đánh giá thành công",
            review
        });

    } catch (error) {
        console.error("Update review error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};

// Xóa đánh giá
const deleteReview = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: "Review ID không hợp lệ"
            });
        }

        const review = await Review.findById(id);

        if (!review) {
            return res.status(404).json({
                message: "Không tìm thấy đánh giá"
            });
        }

        const isOwner =
            review.user.toString() === req.user._id.toString();

        const isAdmin = req.user.role === "admin";

        if (!isOwner && !isAdmin) {
            return res.status(403).json({
                message: "Bạn không có quyền xóa đánh giá này"
            });
        }

        await review.deleteOne();

        // Chỉ thông báo Admin khi Customer xóa
        if (isOwner && !isAdmin) {
            await notifyAdmins(
                "Đánh giá đã bị xóa",
                `${req.user.name} vừa xóa một đánh giá.`
            );
        }

        return res.status(200).json({
            message: "Xóa đánh giá thành công"
        });

    } catch (error) {
        console.error("Delete review error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};

module.exports = {
    createReview,
    getAllReviews,
    getMyReviews,
    getReviewById,
    updateReview,
    deleteReview
};
