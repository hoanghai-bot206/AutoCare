
const Booking = require("../models/Booking");
const Payment = require("../models/Payment");
const Service = require("../models/Service");
const User = require("../models/User");

exports.getDashboardStats = async (req, res) => {
    try {
        const currentYear = new Date().getFullYear();

        // 1. Tổng số lịch đặt
        const totalBookings = await Booking.countDocuments();

        // 2. Tổng số khách hàng
        const totalCustomers = await User.countDocuments({
            role: "customer"
        });

        // 3. Tổng số dịch vụ đang hoạt động
        const totalServices = await Service.countDocuments({
            status: "active"
        });

        // 4. Tổng doanh thu từ thanh toán đã thành công
        const revenueResult = await Payment.aggregate([
            {
                $match: {
                    status: "paid"
                }
            },
            {
                $group: {
                    _id: null,
                    totalRevenue: { $sum: "$amount" }
                }
            }
        ]);

        const totalRevenue = revenueResult[0]?.totalRevenue || 0;

        // 5. Thống kê trạng thái đặt lịch
        const bookingStatusResult = await Booking.aggregate([
            {
                $group: {
                    _id: "$status",
                    total: { $sum: 1 }
                }
            }
        ]);

        const bookingStatuses = {
            pending: 0,
            confirmed: 0,
            inProgress: 0,
            completed: 0,
            cancelled: 0
        };

        bookingStatusResult.forEach((item) => {
            bookingStatuses[item._id] = item.total;
        });

        // 6. Doanh thu 12 tháng trong năm hiện tại
        const monthlyRevenueResult = await Payment.aggregate([
            {
                $match: {
                    status: "paid",
                    paidAt: {
                        $gte: new Date(currentYear, 0, 1),
                        $lt: new Date(currentYear + 1, 0, 1)
                    }
                }
            },
            {
                $group: {
                    _id: {
                        month: { $month: "$paidAt" }
                    },
                    revenue: { $sum: "$amount" }
                }
            },
            {
                $sort: {
                    "_id.month": 1
                }
            }
        ]);

        const monthlyRevenue = Array.from(
            { length: 12 },
            (_, index) => ({
                month: index + 1,
                revenue: 0
            })
        );

        monthlyRevenueResult.forEach((item) => {
            monthlyRevenue[item._id.month - 1].revenue = item.revenue;
        });

        // 7. Năm lịch đặt gần đây
        const recentBookings = await Booking.find()
            .populate("user", "name email phone")
            .populate("service", "name price")
            .populate("vehicle", "brand model licensePlate")
            .sort({ createdAt: -1 })
            .limit(5)
            .lean();

        return res.status(200).json({
            message: "Lấy dữ liệu Dashboard thành công",
            stats: {
                totalBookings,
                totalCustomers,
                totalServices,
                totalRevenue,
                bookingStatuses,
                monthlyRevenue,
                recentBookings
            }
        });

    } catch (error) {
        console.error("Dashboard error:", error);

        return res.status(500).json({
            message: "Không thể lấy dữ liệu Dashboard",
            error: error.message
        });
    }
};
