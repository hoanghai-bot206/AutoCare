
import React, { useEffect, useMemo, useState } from "react";
import {
    FaUsers,
    FaUserShield,
    FaUser,
    FaSearch,
    FaSyncAlt,
    FaEye,
    FaEdit,
    FaTrash,
    FaTimes,
    FaEnvelope,
    FaPhone,
    FaCalendarAlt
} from "react-icons/fa";

import api from "../../services/api";
import "./ManageUsers.css";

const initialForm = {
    name: "",
    email: "",
    phone: "",
    role: "customer"
};

const ManageUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState("");
    const [roleFilter, setRoleFilter] = useState("all");

    const [showModal, setShowModal] = useState(false);
    const [modalType, setModalType] = useState("view");
    const [selectedUser, setSelectedUser] = useState(null);

    const [form, setForm] = useState(initialForm);
    const [error, setError] = useState("");

    // Lấy danh sách người dùng
    const fetchUsers = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/users");

            setUsers(response.data.users || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể tải danh sách người dùng"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    // Thống kê
    const totalUsers = users.length;

    const totalAdmins = users.filter(
        user => user.role === "admin"
    ).length;

    const totalCustomers = users.filter(
        user => user.role === "customer"
    ).length;

    // Tìm kiếm và lọc
    const filteredUsers = useMemo(() => {
        return users.filter(user => {
            const keyword = search.toLowerCase().trim();

            const matchesSearch =
                user.name?.toLowerCase().includes(keyword) ||
                user.email?.toLowerCase().includes(keyword) ||
                user.phone?.includes(keyword);

            const matchesRole =
                roleFilter === "all" ||
                user.role === roleFilter;

            return matchesSearch && matchesRole;
        });
    }, [users, search, roleFilter]);

    // Mở xem chi tiết
    const handleView = async (user) => {
        try {
            const response = await api.get(`/users/${user._id}`);

            setSelectedUser(response.data.user);
            setModalType("view");
            setShowModal(true);
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Không thể xem thông tin người dùng"
            );
        }
    };

    // Mở chỉnh sửa
    const handleEdit = (user) => {
        setSelectedUser(user);

        setForm({
            name: user.name || "",
            email: user.email || "",
            phone: user.phone || "",
            role: user.role || "customer"
        });

        setModalType("edit");
        setShowModal(true);
    };

    // Thay đổi input
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Cập nhật tài khoản
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!selectedUser) return;

        if (!form.name.trim() || !form.email.trim()) {
            alert("Vui lòng nhập họ tên và email");
            return;
        }

        try {
            setSaving(true);

            const response = await api.put(
                `/users/${selectedUser._id}`,
                {
                    name: form.name.trim(),
                    email: form.email.trim(),
                    phone: form.phone.trim(),
                    role: form.role
                }
            );

            setUsers(prev =>
                prev.map(user =>
                    user._id === selectedUser._id
                        ? response.data.user
                        : user
                )
            );

            setShowModal(false);
            setSelectedUser(null);
            setForm(initialForm);

            alert("Cập nhật tài khoản thành công");
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Cập nhật tài khoản thất bại"
            );
        } finally {
            setSaving(false);
        }
    };

    // Xóa tài khoản
    const handleDelete = async (user) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa tài khoản "${user.name}"?\n\nThao tác này sẽ xóa tài khoản khỏi MongoDB.`
        );

        if (!confirmed) return;

        try {
            await api.delete(`/users/${user._id}`);

            setUsers(prev =>
                prev.filter(item => item._id !== user._id)
            );

            alert("Xóa tài khoản thành công");
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Xóa tài khoản thất bại"
            );
        }
    };

    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setSelectedUser(null);
        setForm(initialForm);
    };

    const formatDate = (date) => {
        if (!date) return "Chưa có thông tin";

        return new Date(date).toLocaleDateString("vi-VN");
    };

    return (
        <div className="manage-users">

            {/* HEADER */}
            <div className="users-header">
                <div>
                    <h1>Quản lý người dùng</h1>
                    <p>Quản lý tài khoản và thông tin người dùng hệ thống</p>
                </div>

                <button
                    className="users-refresh-btn"
                    onClick={fetchUsers}
                    disabled={loading}
                >
                    <FaSyncAlt />
                    Làm mới
                </button>
            </div>

            {/* ERROR */}
            {error && (
                <div className="users-error">
                    {error}
                </div>
            )}

            {/* STATISTICS */}
            <div className="users-statistics">

                <div className="users-stat-card">
                    <div className="users-stat-icon total">
                        <FaUsers />
                    </div>

                    <div>
                        <p>Tổng tài khoản</p>
                        <h3>{totalUsers}</h3>
                    </div>
                </div>

                <div className="users-stat-card">
                    <div className="users-stat-icon admin">
                        <FaUserShield />
                    </div>

                    <div>
                        <p>Quản trị viên</p>
                        <h3>{totalAdmins}</h3>
                    </div>
                </div>

                <div className="users-stat-card">
                    <div className="users-stat-icon customer">
                        <FaUser />
                    </div>

                    <div>
                        <p>Khách hàng</p>
                        <h3>{totalCustomers}</h3>
                    </div>
                </div>

            </div>

            {/* FILTER */}
            <div className="users-toolbar">

                <div className="users-search">
                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Tìm tên, email hoặc số điện thoại..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={roleFilter}
                    onChange={e => setRoleFilter(e.target.value)}
                >
                    <option value="all">Tất cả vai trò</option>
                    <option value="admin">Quản trị viên</option>
                    <option value="customer">Khách hàng</option>
                </select>

            </div>

            {/* TABLE */}
            <div className="users-table-container">

                <table className="users-table">
                    <thead>
                        <tr>
                            <th>STT</th>
                            <th>Người dùng</th>
                            <th>Email</th>
                            <th>Số điện thoại</th>
                            <th>Vai trò</th>
                            <th>Ngày tạo</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="users-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : filteredUsers.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="users-empty">
                                    Không tìm thấy người dùng
                                </td>
                            </tr>
                        ) : (
                            filteredUsers.map((user, index) => (
                                <tr key={user._id}>
                                    <td>{index + 1}</td>

                                    <td>
                                        <div className="users-name">
                                            <div className="users-avatar">
                                                {user.name?.charAt(0).toUpperCase()}
                                            </div>

                                            <strong>{user.name}</strong>
                                        </div>
                                    </td>

                                    <td>{user.email}</td>

                                    <td>{user.phone || "Chưa cập nhật"}</td>

                                    <td>
                                        <span className={`users-role ${user.role}`}>
                                            {user.role === "admin"
                                                ? "Admin"
                                                : "Customer"}
                                        </span>
                                    </td>

                                    <td>{formatDate(user.createdAt)}</td>

                                    <td>
                                        <div className="users-actions">

                                            <button
                                                className="view"
                                                title="Xem chi tiết"
                                                onClick={() => handleView(user)}
                                            >
                                                <FaEye />
                                            </button>

                                            <button
                                                className="edit"
                                                title="Chỉnh sửa"
                                                onClick={() => handleEdit(user)}
                                            >
                                                <FaEdit />
                                            </button>

                                            <button
                                                className="delete"
                                                title="Xóa tài khoản"
                                                onClick={() => handleDelete(user)}
                                            >
                                                <FaTrash />
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

            </div>

            <div className="users-table-footer">
                Hiển thị {filteredUsers.length} / {totalUsers} tài khoản
            </div>

            {/* MODAL */}
            {showModal && selectedUser && (
                <div
                    className="users-modal-overlay"
                    onClick={closeModal}
                >
                    <div
                        className="users-modal"
                        onClick={e => e.stopPropagation()}
                    >

                        <div className="users-modal-header">
                            <h2>
                                {modalType === "view"
                                    ? "Chi tiết người dùng"
                                    : "Chỉnh sửa người dùng"}
                            </h2>

                            <button onClick={closeModal}>
                                <FaTimes />
                            </button>
                        </div>

                        {modalType === "view" ? (
                            <div className="users-detail">

                                <div className="users-detail-avatar">
                                    {selectedUser.name?.charAt(0).toUpperCase()}
                                </div>

                                <h3>{selectedUser.name}</h3>

                                <span className={`users-role ${selectedUser.role}`}>
                                    {selectedUser.role === "admin"
                                        ? "Quản trị viên"
                                        : "Khách hàng"}
                                </span>

                                <div className="users-detail-row">
                                    <FaEnvelope />
                                    <span>{selectedUser.email}</span>
                                </div>

                                <div className="users-detail-row">
                                    <FaPhone />
                                    <span>{selectedUser.phone || "Chưa cập nhật"}</span>
                                </div>

                                <div className="users-detail-row">
                                    <FaCalendarAlt />
                                    <span>
                                        Ngày tạo: {formatDate(selectedUser.createdAt)}
                                    </span>
                                </div>

                                <div className="users-detail-row">
                                    <FaCalendarAlt />
                                    <span>
                                        Cập nhật: {formatDate(selectedUser.updatedAt)}
                                    </span>
                                </div>

                            </div>
                        ) : (
                            <form onSubmit={handleSubmit} className="users-form">

                                <label>Họ và tên</label>
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    required
                                />

                                <label>Email</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    onChange={handleChange}
                                    required
                                />

                                <label>Số điện thoại</label>
                                <input
                                    name="phone"
                                    value={form.phone}
                                    onChange={handleChange}
                                />

                                <label>Vai trò</label>
                                <select
                                    name="role"
                                    value={form.role}
                                    onChange={handleChange}
                                >
                                    <option value="customer">Customer</option>
                                    <option value="admin">Admin</option>
                                </select>

                                <div className="users-form-actions">
                                    <button
                                        type="button"
                                        className="cancel"
                                        onClick={closeModal}
                                        disabled={saving}
                                    >
                                        Hủy
                                    </button>

                                    <button
                                        type="submit"
                                        className="save"
                                        disabled={saving}
                                    >
                                        {saving ? "Đang lưu..." : "Lưu thay đổi"}
                                    </button>
                                </div>

                            </form>
                        )}

                    </div>
                </div>
            )}

        </div>
    );
};

export default ManageUsers;
