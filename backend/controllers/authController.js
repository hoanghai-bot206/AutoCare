
const User = require("../models/User");
const Notification = require("../models/Notification");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const { sendNotification } = require("../sockets/notificationSocket");

// Gửi thông báo đăng ký mới đến tất cả Admin
const notifyAdminsNewUser = async (user) => {
    try {
        const admins = await User.find({
            role: "admin"
        }).select("_id");

        await Promise.all(
            admins.map(async (admin) => {
                const notification = await Notification.create({
                    recipient: admin._id,
                    title: "Có khách hàng mới đăng ký",
                    message: `${user.name} vừa đăng ký tài khoản Auto Care.`,
                    type: "user",
                    link: "/notifications"
                });

                sendNotification(
                    admin._id.toString(),
                    notification
                );
            })
        );
    } catch (error) {
        console.error(
            "Gửi thông báo đăng ký mới thất bại:",
            error.message
        );
    }
};

// ==================== ĐĂNG KÝ ====================
exports.register = async (req, res) => {
    try {
        const { name, email, phone, password } = req.body;

        if (!name || !email || !phone || !password) {
            return res.status(400).json({
                message: "Vui lòng nhập đầy đủ thông tin"
            });
        }

        const normalizedName = name.trim();
        const normalizedEmail = email.trim().toLowerCase();
        const normalizedPhone = phone.trim();

        if (!normalizedName || !normalizedEmail || !normalizedPhone) {
            return res.status(400).json({
                message: "Thông tin không được để trống"
            });
        }

        if (!/^[0-9]{10,11}$/.test(normalizedPhone)) {
            return res.status(400).json({
                message: "Số điện thoại phải gồm 10 hoặc 11 chữ số"
            });
        }

        if (password.length < 8) {
            return res.status(400).json({
                message: "Mật khẩu phải có ít nhất 8 ký tự"
            });
        }

        const existingUser = await User.findOne({
            email: normalizedEmail
        });

        if (existingUser) {
            return res.status(400).json({
                message: "Email đã tồn tại"
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name: normalizedName,
            email: normalizedEmail,
            phone: normalizedPhone,
            password: hashedPassword
        });

        // Customer đăng ký thành công -> thông báo cho Admin
        if (user.role === "customer") {
            await notifyAdminsNewUser(user);
        }

        return res.status(201).json({
            message: "Đăng ký thành công",
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role
            }
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "Email đã được sử dụng"
            });
        }

        return res.status(500).json({
            message: "Lỗi đăng ký tài khoản",
            error: error.message
        });
    }
};

// ==================== ĐĂNG NHẬP ====================
exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Vui lòng nhập email và mật khẩu"
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const user = await User.findOne({
            email: normalizedEmail
        });

        if (!user) {
            return res.status(401).json({
                message: "Email hoặc mật khẩu không chính xác"
            });
        }

        const isMatch = await bcrypt.compare(
            password,
            user.password
        );

        if (!isMatch) {
            return res.status(401).json({
                message: "Email hoặc mật khẩu không chính xác"
            });
        }

        if (!process.env.JWT_SECRET) {
            throw new Error("JWT_SECRET chưa được cấu hình");
        }

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "7d"
            }
        );

        return res.status(200).json({
            message: "Đăng nhập thành công",
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone || "",
                role: user.role
            }
        });

    } catch (error) {
        return res.status(500).json({
            message: "Lỗi đăng nhập",
            error: error.message
        });
    }
};
