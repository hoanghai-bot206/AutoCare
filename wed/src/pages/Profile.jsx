
import React, { useEffect, useState } from "react";

import {
    FaUserCircle,
    FaUser,
    FaEnvelope,
    FaPhone,
    FaEdit,
    FaSave,
    FaTimes,
    FaShieldAlt,
    FaLock,
    FaEye,
    FaEyeSlash,
    FaSyncAlt
} from "react-icons/fa";

import {
    getProfile,
    updateProfile,
    changePassword
} from "../services/userService";

import "./Profile.css";

function Profile() {
    const [user, setUser] = useState(null);

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        phone: ""
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    const [editing, setEditing] = useState(false);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [changingPassword, setChangingPassword] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [passwordMessage, setPasswordMessage] = useState("");
    const [passwordError, setPasswordError] = useState("");

    const [showCurrentPassword, setShowCurrentPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // LẤY THÔNG TIN HỒ SƠ
    const fetchProfile = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getProfile();

            if (!data.user) {
                throw new Error("Không tìm thấy thông tin tài khoản");
            }

            setUser(data.user);

            setFormData({
                name: data.user.name || "",
                email: data.user.email || "",
                phone: data.user.phone || ""
            });
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Không thể tải thông tin cá nhân"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    // THAY ĐỔI THÔNG TIN
    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // LƯU THÔNG TIN
    const handleSave = async (e) => {
        e.preventDefault();

        setMessage("");
        setError("");

        if (!formData.name.trim()) {
            setError("Vui lòng nhập họ tên");
            return;
        }

        if (
            formData.phone.trim() &&
            !/^[0-9]{10,11}$/.test(formData.phone.trim())
        ) {
            setError("Số điện thoại phải gồm 10 hoặc 11 chữ số");
            return;
        }

        try {
            setSaving(true);

            const data = await updateProfile({
                name: formData.name.trim(),
                email: formData.email.trim(),
                phone: formData.phone.trim()
            });

            const updatedUser = data.user;

            setUser(updatedUser);

            setFormData({
                name: updatedUser.name || "",
                email: updatedUser.email || "",
                phone: updatedUser.phone || ""
            });

            // Cập nhật thông tin người dùng trong localStorage
            const oldUser = JSON.parse(
                localStorage.getItem("user") || "{}"
            );

            const newUser = {
                ...oldUser,
                ...updatedUser
            };

            localStorage.setItem("user", JSON.stringify(newUser));

            // Thông báo Navbar cập nhật tên người dùng
            window.dispatchEvent(new Event("storage"));

            setEditing(false);
            setMessage("Cập nhật thông tin thành công!");
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Cập nhật thông tin thất bại"
            );
        } finally {
            setSaving(false);
        }
    };

    // HỦY CHỈNH SỬA
    const handleCancelEdit = () => {
        setFormData({
            name: user?.name || "",
            email: user?.email || "",
            phone: user?.phone || ""
        });

        setEditing(false);
        setError("");
        setMessage("");
    };

    // THAY ĐỔI CÁC Ô MẬT KHẨU
    const handlePasswordChange = (e) => {
        const { name, value } = e.target;

        setPasswordData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // ĐỔI MẬT KHẨU
    const handleChangePassword = async (e) => {
        e.preventDefault();

        setPasswordMessage("");
        setPasswordError("");

        if (
            !passwordData.currentPassword ||
            !passwordData.newPassword ||
            !passwordData.confirmPassword
        ) {
            setPasswordError("Vui lòng nhập đầy đủ thông tin");
            return;
        }

        if (passwordData.newPassword.length < 8) {
            setPasswordError("Mật khẩu mới phải có ít nhất 8 ký tự");
            return;
        }

        if (
            passwordData.newPassword !==
            passwordData.confirmPassword
        ) {
            setPasswordError("Mật khẩu xác nhận không khớp");
            return;
        }

        if (
            passwordData.currentPassword ===
            passwordData.newPassword
        ) {
            setPasswordError(
                "Mật khẩu mới phải khác mật khẩu hiện tại"
            );
            return;
        }

        try {
            setChangingPassword(true);

            const data = await changePassword(passwordData);

            setPasswordMessage(
                data.message || "Đổi mật khẩu thành công!"
            );

            setPasswordData({
                currentPassword: "",
                newPassword: "",
                confirmPassword: ""
            });
        } catch (err) {
            setPasswordError(
                err.response?.data?.message ||
                "Đổi mật khẩu thất bại"
            );
        } finally {
            setChangingPassword(false);
        }
    };

    const getRoleName = (role) => {
        if (role === "admin") return "Quản trị viên";
        if (role === "customer") return "Khách hàng";
        return "Chưa xác định";
    };

    if (loading) {
        return (
            <div className="profile-loading">
                <FaSyncAlt className="profile-spinner" />
                <p>Đang tải thông tin cá nhân...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="profile-page">
                <div className="profile-alert error">
                    {error || "Không thể tải thông tin tài khoản"}
                </div>
                <button
                    type="button"
                    className="profile-retry-btn"
                    onClick={fetchProfile}
                >
                    <FaSyncAlt /> Thử tải lại
                </button>
            </div>
        );
    }

    return (
        <div className="profile-page">

            {/* TIÊU ĐỀ */}
            <div className="profile-page-header">
                <div>
                    <h2>Thông tin cá nhân</h2>
                    <p>Quản lý thông tin tài khoản Auto Care</p>
                </div>
            </div>

            {/* THẺ THÔNG TIN TÀI KHOẢN */}
            <div className="profile-user-card">
                <div className="profile-avatar">
                    <FaUserCircle />
                </div>

                <div className="profile-user-info">
                    <h3>{user.name}</h3>
                    <p>{user.email}</p>

                    <span className={`profile-role ${user.role}`}>
                        <FaShieldAlt />
                        {getRoleName(user.role)}
                    </span>
                </div>
            </div>

            {/* THÔNG TIN CÁ NHÂN */}
            <section className="profile-section">
                <div className="profile-section-header">
                    <div>
                        <h3>Thông tin cá nhân</h3>
                        <p>Cập nhật thông tin tài khoản của bạn</p>
                    </div>

                    {!editing ? (
                        <button
                            type="button"
                            className="profile-edit-btn"
                            onClick={() => {
                                setEditing(true);
                                setMessage("");
                                setError("");
                            }}
                        >
                            <FaEdit /> Chỉnh sửa
                        </button>
                    ) : (
                        <div className="profile-action-group">
                            <button
                                type="button"
                                className="profile-cancel-btn"
                                onClick={handleCancelEdit}
                                disabled={saving}
                            >
                                <FaTimes /> Hủy
                            </button>

                            <button
                                type="submit"
                                form="profile-info-form"
                                className="profile-save-btn"
                                disabled={saving}
                            >
                                {saving ? (
                                    <>
                                        <FaSyncAlt className="profile-spinner" />
                                        Đang lưu...
                                    </>
                                ) : (
                                    <>
                                        <FaSave /> Lưu thông tin
                                    </>
                                )}
                            </button>
                        </div>
                    )}
                </div>

                {message && (
                    <div className="profile-alert success">
                        {message}
                    </div>
                )}

                {error && (
                    <div className="profile-alert error">
                        {error}
                    </div>
                )}

                <form
                    id="profile-info-form"
                    onSubmit={handleSave}
                    className="profile-form"
                >
                    <div className="profile-form-grid">

                        <div className="profile-field">
                            <label>
                                <FaUser /> Họ và tên
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                disabled={!editing}
                                placeholder="Nhập họ và tên"
                            />
                        </div>

                        <div className="profile-field">
                            <label>
                                <FaEnvelope /> Email
                            </label>
                            <input
                                type="email"
                                name="email"
                                value={formData.email}
                                disabled
                                readOnly
                            />
                            <small>Email hiện chưa cho phép chỉnh sửa tại trang hồ sơ.</small>
                        </div>

                        <div className="profile-field">
                            <label>
                                <FaPhone /> Số điện thoại
                            </label>
                            <input
                                type="tel"
                                name="phone"
                                value={formData.phone}
                                onChange={handleChange}
                                disabled={!editing}
                                placeholder="Nhập số điện thoại"
                            />
                        </div>

                        <div className="profile-field">
                            <label>
                                <FaShieldAlt /> Vai trò tài khoản
                            </label>
                            <input
                                type="text"
                                value={getRoleName(user.role)}
                                disabled
                                readOnly
                            />
                        </div>

                    </div>
                </form>
            </section>

            {/* ĐỔI MẬT KHẨU */}
            <section className="profile-section">
                <div className="profile-section-header">
                    <div>
                        <h3>
                            <FaLock /> Đổi mật khẩu
                        </h3>
                        <p>
                            Hãy sử dụng mật khẩu mới có ít nhất 8 ký tự
                        </p>
                    </div>
                </div>

                {passwordMessage && (
                    <div className="profile-alert success">
                        {passwordMessage}
                    </div>
                )}

                {passwordError && (
                    <div className="profile-alert error">
                        {passwordError}
                    </div>
                )}

                <form
                    className="profile-password-form"
                    onSubmit={handleChangePassword}
                >
                    <div className="profile-field">
                        <label>Mật khẩu hiện tại</label>

                        <div className="profile-password-input">
                            <input
                                type={showCurrentPassword ? "text" : "password"}
                                name="currentPassword"
                                value={passwordData.currentPassword}
                                onChange={handlePasswordChange}
                                placeholder="Nhập mật khẩu hiện tại"
                                autoComplete="current-password"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowCurrentPassword(!showCurrentPassword)
                                }
                                aria-label="Hiện hoặc ẩn mật khẩu hiện tại"
                            >
                                {showCurrentPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                    </div>

                    <div className="profile-field">
                        <label>Mật khẩu mới</label>

                        <div className="profile-password-input">
                            <input
                                type={showNewPassword ? "text" : "password"}
                                name="newPassword"
                                value={passwordData.newPassword}
                                onChange={handlePasswordChange}
                                placeholder="Nhập mật khẩu mới"
                                autoComplete="new-password"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowNewPassword(!showNewPassword)
                                }
                                aria-label="Hiện hoặc ẩn mật khẩu mới"
                            >
                                {showNewPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                    </div>

                    <div className="profile-field">
                        <label>Xác nhận mật khẩu mới</label>

                        <div className="profile-password-input">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                name="confirmPassword"
                                value={passwordData.confirmPassword}
                                onChange={handlePasswordChange}
                                placeholder="Nhập lại mật khẩu mới"
                                autoComplete="new-password"
                            />

                            <button
                                type="button"
                                onClick={() =>
                                    setShowConfirmPassword(!showConfirmPassword)
                                }
                                aria-label="Hiện hoặc ẩn mật khẩu xác nhận"
                            >
                                {showConfirmPassword ? <FaEyeSlash /> : <FaEye />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="profile-change-password-btn"
                        disabled={changingPassword}
                    >
                        {changingPassword ? (
                            <>
                                <FaSyncAlt className="profile-spinner" />
                                Đang đổi mật khẩu...
                            </>
                        ) : (
                            <>
                                <FaLock /> Đổi mật khẩu
                            </>
                        )}
                    </button>
                </form>
            </section>

        </div>
    );
}

export default Profile;
