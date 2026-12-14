
import React, { useEffect, useMemo, useState } from "react";
import {
    FaSearch,
    FaSyncAlt,
    FaEye,
    FaEdit,
    FaTrash,
    FaCar,
    FaTimes,
    FaUser,
    FaCalendarAlt,
    FaPalette,
    FaIdCard
} from "react-icons/fa";

import api from "../../services/api";
import "./ManageVehicles.css";

const initialForm = {
    brand: "",
    model: "",
    licensePlate: "",
    color: "",
    year: ""
};

function ManageVehicles() {
    const [vehicles, setVehicles] = useState([]);
    const [loading, setLoading] = useState(false);

    const [keyword, setKeyword] = useState("");
    const [brandFilter, setBrandFilter] = useState("all");

    const [showModal, setShowModal] = useState(false);
    const [selectedVehicle, setSelectedVehicle] = useState(null);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(initialForm);

    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");

    // Lấy toàn bộ phương tiện - Admin Token
    const fetchVehicles = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/vehicles");

            setVehicles(response.data.vehicles || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể tải danh sách phương tiện."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVehicles();
    }, []);

    // Danh sách hãng xe
    const brands = useMemo(() => {
        return [...new Set(
            vehicles
                .map((item) => item.brand)
                .filter(Boolean)
        )].sort();
    }, [vehicles]);

    // Tìm kiếm và lọc
    const filteredVehicles = useMemo(() => {
        return vehicles.filter((vehicle) => {
            const search = keyword.toLowerCase().trim();

            const ownerName =
                typeof vehicle.user === "object"
                    ? vehicle.user?.name || ""
                    : "";

            const ownerEmail =
                typeof vehicle.user === "object"
                    ? vehicle.user?.email || ""
                    : "";

            const matchKeyword =
                vehicle.brand?.toLowerCase().includes(search) ||
                vehicle.model?.toLowerCase().includes(search) ||
                vehicle.licensePlate?.toLowerCase().includes(search) ||
                ownerName.toLowerCase().includes(search) ||
                ownerEmail.toLowerCase().includes(search);

            const matchBrand =
                brandFilter === "all" ||
                vehicle.brand === brandFilter;

            return matchKeyword && matchBrand;
        });
    }, [vehicles, keyword, brandFilter]);

    const openDetail = (vehicle) => {
        setSelectedVehicle(vehicle);
        setShowModal(true);
    };

    const openEdit = (vehicle) => {
        setSelectedVehicle(null);
        setEditingId(vehicle._id);

        setForm({
            brand: vehicle.brand || "",
            model: vehicle.model || "",
            licensePlate: vehicle.licensePlate || "",
            color: vehicle.color || "",
            year: vehicle.year || ""
        });

        setError("");
        setShowModal(true);
    };

    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
        setSelectedVehicle(null);
        setEditingId(null);
        setForm(initialForm);
        setError("");
    };

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Cập nhật xe - Admin Token
    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (
            !form.brand.trim() ||
            !form.model.trim() ||
            !form.licensePlate.trim()
        ) {
            setError("Vui lòng nhập đầy đủ hãng xe, tên xe và biển số.");
            return;
        }

        const currentYear = new Date().getFullYear();

        if (
            form.year !== "" &&
            (
                !Number.isInteger(Number(form.year)) ||
                Number(form.year) < 1900 ||
                Number(form.year) > currentYear + 1
            )
        ) {
            setError("Năm sản xuất không hợp lệ.");
            return;
        }

        const payload = {
            brand: form.brand.trim(),
            model: form.model.trim(),
            licensePlate: form.licensePlate.trim().toUpperCase(),
            color: form.color.trim()
        };

        if (form.year !== "") {
            payload.year = Number(form.year);
        }

        try {
            setSaving(true);

            await api.put(`/vehicles/${editingId}`, payload);

            setMessage("Cập nhật phương tiện thành công.");

            closeModal();
            await fetchVehicles();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể cập nhật phương tiện."
            );
        } finally {
            setSaving(false);
        }
    };

    // Xóa xe - Admin Token
    const handleDelete = async (vehicle) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa xe ${vehicle.licensePlate} không?`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await api.delete(`/vehicles/${vehicle._id}`);

            setMessage("Xóa phương tiện thành công.");

            await fetchVehicles();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể xóa phương tiện."
            );
        }
    };

    const getOwnerName = (vehicle) => {
        if (!vehicle.user) return "Không xác định";

        if (typeof vehicle.user === "object") {
            return vehicle.user.name || "Chưa có tên";
        }

        return "Không có thông tin khách hàng";
    };

    const getOwnerEmail = (vehicle) => {
        if (typeof vehicle.user === "object") {
            return vehicle.user.email || "Chưa có email";
        }

        return "Không có thông tin email";
    };

    return (
        <div className="manage-vehicles">
            {/* Header */}
            <div className="vehicles-heading">
                <div>
                    <h1>Quản lý phương tiện</h1>
                    <p>Quản lý thông tin xe của khách hàng Auto Care.</p>
                </div>

                <button
                    className="vehicle-refresh-btn"
                    onClick={fetchVehicles}
                    disabled={loading}
                >
                    <FaSyncAlt />
                    Làm mới
                </button>
            </div>

            {/* Thông báo */}
            {message && (
                <div className="vehicle-alert success">
                    <span>{message}</span>
                    <button onClick={() => setMessage("")}>
                        <FaTimes />
                    </button>
                </div>
            )}

            {error && !showModal && (
                <div className="vehicle-alert error">
                    <span>{error}</span>
                    <button onClick={() => setError("")}>
                        <FaTimes />
                    </button>
                </div>
            )}

            {/* Thống kê */}
            <div className="vehicle-statistics">
                <div className="vehicle-stat-card">
                    <div className="vehicle-stat-icon blue">
                        <FaCar />
                    </div>
                    <div>
                        <span>Tổng phương tiện</span>
                        <h2>{vehicles.length}</h2>
                    </div>
                </div>

                <div className="vehicle-stat-card">
                    <div className="vehicle-stat-icon green">
                        <FaUser />
                    </div>
                    <div>
                        <span>Số khách hàng có xe</span>
                        <h2>
                            {new Set(
                                vehicles
                                    .map((v) =>
                                        typeof v.user === "object"
                                            ? v.user?._id
                                            : v.user
                                    )
                                    .filter(Boolean)
                            ).size}
                        </h2>
                    </div>
                </div>

                <div className="vehicle-stat-card">
                    <div className="vehicle-stat-icon orange">
                        <FaIdCard />
                    </div>
                    <div>
                        <span>Số hãng xe</span>
                        <h2>{brands.length}</h2>
                    </div>
                </div>
            </div>

            {/* Bộ lọc */}
            <div className="vehicle-filter">
                <div className="vehicle-search">
                    <FaSearch />
                    <input
                        type="text"
                        placeholder="Tìm biển số, hãng xe, tên khách hàng..."
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                    />
                </div>

                <select
                    value={brandFilter}
                    onChange={(e) => setBrandFilter(e.target.value)}
                >
                    <option value="all">Tất cả hãng xe</option>

                    {brands.map((brand) => (
                        <option key={brand} value={brand}>
                            {brand}
                        </option>
                    ))}
                </select>
            </div>

            {/* Bảng dữ liệu */}
            <div className="vehicle-table-container">
                <div className="vehicle-table-heading">
                    <h3>Danh sách phương tiện</h3>
                    <span>{filteredVehicles.length} phương tiện</span>
                </div>

                {loading ? (
                    <div className="vehicle-empty">
                        Đang tải danh sách phương tiện...
                    </div>
                ) : filteredVehicles.length === 0 ? (
                    <div className="vehicle-empty">
                        <FaCar />
                        <p>Không tìm thấy phương tiện nào.</p>
                    </div>
                ) : (
                    <div className="vehicle-table-scroll">
                        <table className="vehicle-table">
                            <thead>
                                <tr>
                                    <th>STT</th>
                                    <th>Biển số</th>
                                    <th>Hãng xe</th>
                                    <th>Dòng xe</th>
                                    <th>Màu xe</th>
                                    <th>Năm sản xuất</th>
                                    <th>Khách hàng</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredVehicles.map((vehicle, index) => (
                                    <tr key={vehicle._id}>
                                        <td>{index + 1}</td>

                                        <td>
                                            <span className="vehicle-plate">
                                                {vehicle.licensePlate}
                                            </span>
                                        </td>

                                        <td>{vehicle.brand}</td>

                                        <td>{vehicle.model}</td>

                                        <td>
                                            {vehicle.color || "Chưa cập nhật"}
                                        </td>

                                        <td>
                                            {vehicle.year || "Chưa cập nhật"}
                                        </td>

                                        <td>
                                            <div className="vehicle-owner">
                                                <strong>
                                                    {getOwnerName(vehicle)}
                                                </strong>
                                                <span>
                                                    {getOwnerEmail(vehicle)}
                                                </span>
                                            </div>
                                        </td>

                                        <td>
                                            <div className="vehicle-actions">
                                                <button
                                                    className="vehicle-view-btn"
                                                    title="Xem chi tiết"
                                                    onClick={() =>
                                                        openDetail(vehicle)
                                                    }
                                                >
                                                    <FaEye />
                                                </button>

                                                <button
                                                    className="vehicle-edit-btn"
                                                    title="Chỉnh sửa"
                                                    onClick={() =>
                                                        openEdit(vehicle)
                                                    }
                                                >
                                                    <FaEdit />
                                                </button>

                                                <button
                                                    className="vehicle-delete-btn"
                                                    title="Xóa"
                                                    onClick={() =>
                                                        handleDelete(vehicle)
                                                    }
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Modal chi tiết */}
            {showModal && selectedVehicle && (
                <div className="vehicle-modal-overlay">
                    <div className="vehicle-modal">
                        <div className="vehicle-modal-header">
                            <div>
                                <h2>Chi tiết phương tiện</h2>
                                <p>Thông tin phương tiện của khách hàng.</p>
                            </div>

                            <button onClick={closeModal}>
                                <FaTimes />
                            </button>
                        </div>

                        <div className="vehicle-detail-plate">
                            <FaCar />
                            <h2>{selectedVehicle.licensePlate}</h2>
                        </div>

                        <div className="vehicle-detail-grid">
                            <div>
                                <FaCar />
                                <span>Hãng xe</span>
                                <strong>{selectedVehicle.brand}</strong>
                            </div>

                            <div>
                                <FaCar />
                                <span>Dòng xe</span>
                                <strong>{selectedVehicle.model}</strong>
                            </div>

                            <div>
                                <FaPalette />
                                <span>Màu xe</span>
                                <strong>
                                    {selectedVehicle.color || "Chưa cập nhật"}
                                </strong>
                            </div>

                            <div>
                                <FaCalendarAlt />
                                <span>Năm sản xuất</span>
                                <strong>
                                    {selectedVehicle.year || "Chưa cập nhật"}
                                </strong>
                            </div>
                        </div>

                        <div className="vehicle-customer-info">
                            <h3>Thông tin khách hàng</h3>
                            <p>
                                <strong>Họ tên:</strong>{" "}
                                {getOwnerName(selectedVehicle)}
                            </p>
                            <p>
                                <strong>Email:</strong>{" "}
                                {getOwnerEmail(selectedVehicle)}
                            </p>
                        </div>

                        <div className="vehicle-modal-actions">
                            <button
                                className="vehicle-cancel-btn"
                                onClick={closeModal}
                            >
                                Đóng
                            </button>

                            <button
                                className="vehicle-save-btn"
                                onClick={() => openEdit(selectedVehicle)}
                            >
                                <FaEdit />
                                Chỉnh sửa
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Modal chỉnh sửa */}
            {showModal && editingId && (
                <div
                    className="vehicle-modal-overlay"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) closeModal();
                    }}
                >
                    <div className="vehicle-modal">
                        <div className="vehicle-modal-header">
                            <div>
                                <h2>Cập nhật phương tiện</h2>
                                <p>Chỉnh sửa thông tin xe.</p>
                            </div>

                            <button onClick={closeModal} disabled={saving}>
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="vehicle-form-group">
                                <label>Hãng xe *</label>
                                <input
                                    name="brand"
                                    value={form.brand}
                                    onChange={handleChange}
                                    placeholder="Ví dụ: VinFast"
                                    required
                                />
                            </div>

                            <div className="vehicle-form-group">
                                <label>Dòng xe *</label>
                                <input
                                    name="model"
                                    value={form.model}
                                    onChange={handleChange}
                                    placeholder="Ví dụ: VF5"
                                    required
                                />
                            </div>

                            <div className="vehicle-form-group">
                                <label>Biển số xe *</label>
                                <input
                                    name="licensePlate"
                                    value={form.licensePlate}
                                    onChange={handleChange}
                                    placeholder="Ví dụ: 79A12345"
                                    required
                                />
                            </div>

                            <div className="vehicle-form-row">
                                <div className="vehicle-form-group">
                                    <label>Màu xe</label>
                                    <input
                                        name="color"
                                        value={form.color}
                                        onChange={handleChange}
                                        placeholder="Ví dụ: Trắng"
                                    />
                                </div>

                                <div className="vehicle-form-group">
                                    <label>Năm sản xuất</label>
                                    <input
                                        type="number"
                                        name="year"
                                        min="1900"
                                        max={new Date().getFullYear() + 1}
                                        value={form.year}
                                        onChange={handleChange}
                                        placeholder="2025"
                                    />
                                </div>
                            </div>

                            {error && (
                                <div className="vehicle-alert error">
                                    {error}
                                </div>
                            )}

                            <div className="vehicle-modal-actions">
                                <button
                                    type="button"
                                    className="vehicle-cancel-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="vehicle-save-btn"
                                    disabled={saving}
                                >
                                    {saving ? "Đang lưu..." : "Lưu thay đổi"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManageVehicles;
