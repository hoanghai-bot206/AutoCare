
import React, { useEffect, useMemo, useState } from "react";
import {
    FaPlus,
    FaSearch,
    FaEdit,
    FaTrash,
    FaSyncAlt,
    FaTools,
    FaClock,
    FaMoneyBillWave,
    FaTimes,
    FaImage
} from "react-icons/fa";

import api from "../../services/api";
import "./ManageServices.css";

const categories = [
    { value: "wash", label: "Rửa xe" },
    { value: "interior", label: "Vệ sinh nội thất" },
    { value: "polishing", label: "Đánh bóng" },
    { value: "ceramic", label: "Phủ Ceramic" },
    { value: "maintenance", label: "Bảo dưỡng" }
];

const initialForm = {
    name: "",
    description: "",
    price: "",
    duration: "",
    category: "wash",
    image: "",
    status: "active"
};

const formatPrice = (price) =>
    Number(price || 0).toLocaleString("vi-VN") + " đ";

function ManageServices() {
    const [services, setServices] = useState([]);
    const [loading, setLoading] = useState(false);

    const [keyword, setKeyword] = useState("");
    const [categoryFilter, setCategoryFilter] = useState("all");
    const [statusFilter, setStatusFilter] = useState("all");

    const [showModal, setShowModal] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [form, setForm] = useState(initialForm);
    const [saving, setSaving] = useState(false);

    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const fetchServices = async () => {
        try {
            setLoading(true);
            setError("");

            // Admin Token được api tự động gửi nếu đã cấu hình interceptor
            const response = await api.get("/services");

            setServices(response.data.services || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể tải danh sách dịch vụ."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchServices();
    }, []);

    const filteredServices = useMemo(() => {
        return services.filter((service) => {
            const search = keyword.toLowerCase().trim();

            const matchKeyword =
                service.name?.toLowerCase().includes(search) ||
                service.description?.toLowerCase().includes(search);

            const matchCategory =
                categoryFilter === "all" ||
                service.category === categoryFilter;

            const matchStatus =
                statusFilter === "all" ||
                service.status === statusFilter;

            return matchKeyword && matchCategory && matchStatus;
        });
    }, [services, keyword, categoryFilter, statusFilter]);

    const activeCount = services.filter(
        (item) => item.status === "active"
    ).length;

    const inactiveCount = services.filter(
        (item) => item.status === "inactive"
    ).length;

    const getCategoryName = (value) => {
        return categories.find((item) => item.value === value)?.label || value;
    };

    const openAddModal = () => {
        setEditingId(null);
        setForm(initialForm);
        setError("");
        setShowModal(true);
    };

    const openEditModal = (service) => {
        setEditingId(service._id);

        setForm({
            name: service.name || "",
            description: service.description || "",
            price: service.price ?? "",
            duration: service.duration ?? "",
            category: service.category || "wash",
            image: service.image || "",
            status: service.status || "active"
        });

        setError("");
        setShowModal(true);
    };

    const closeModal = () => {
        if (saving) return;

        setShowModal(false);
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

    const handleSubmit = async (e) => {
        e.preventDefault();

        setError("");
        setMessage("");

        if (
            !form.name.trim() ||
            !form.description.trim() ||
            form.price === "" ||
            form.duration === "" ||
            !form.category
        ) {
            setError("Vui lòng nhập đầy đủ thông tin dịch vụ.");
            return;
        }

        const price = Number(form.price);
        const duration = Number(form.duration);

        if (!Number.isFinite(price) || price < 0) {
            setError("Giá dịch vụ phải là số hợp lệ và không được âm.");
            return;
        }

        if (!Number.isInteger(duration) || duration < 1) {
            setError("Thời gian thực hiện phải là số nguyên từ 1 phút.");
            return;
        }

        const payload = {
            ...form,
            name: form.name.trim(),
            description: form.description.trim(),
            price,
            duration
        };

        try {
            setSaving(true);

            if (editingId) {
                await api.put(`/services/${editingId}`, payload);
                setMessage("Cập nhật dịch vụ thành công.");
            } else {
                await api.post("/services", payload);
                setMessage("Thêm dịch vụ thành công.");
            }

            setShowModal(false);
            setEditingId(null);
            setForm(initialForm);

            await fetchServices();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể lưu thông tin dịch vụ."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async (service) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa dịch vụ "${service.name}" không?\n\nLưu ý: Thao tác này sẽ xóa dịch vụ khỏi MongoDB.`
        );

        if (!confirmed) return;

        try {
            setError("");
            setMessage("");

            await api.delete(`/services/${service._id}`);

            setMessage("Xóa dịch vụ thành công.");

            await fetchServices();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể xóa dịch vụ."
            );
        }
    };

    const handleToggleStatus = async (service) => {
        const newStatus =
            service.status === "active" ? "inactive" : "active";

        try {
            setError("");
            setMessage("");

            await api.put(`/services/${service._id}`, {
                status: newStatus
            });

            setMessage(
                newStatus === "active"
                    ? "Đã kích hoạt dịch vụ."
                    : "Đã ngừng hoạt động dịch vụ."
            );

            await fetchServices();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể thay đổi trạng thái dịch vụ."
            );
        }
    };

    return (
        <div className="manage-services">
            <div className="services-heading">
                <div>
                    <h1>Quản lý dịch vụ</h1>
                    <p>Quản lý danh sách dịch vụ của hệ thống Auto Care.</p>
                </div>

                <button
                    className="service-add-btn"
                    onClick={openAddModal}
                >
                    <FaPlus />
                    Thêm dịch vụ
                </button>
            </div>

            {message && (
                <div className="service-alert success">
                    {message}
                    <button onClick={() => setMessage("")}>
                        <FaTimes />
                    </button>
                </div>
            )}

            {error && !showModal && (
                <div className="service-alert error">
                    {error}
                    <button onClick={() => setError("")}>
                        <FaTimes />
                    </button>
                </div>
            )}

            <div className="service-statistics">
                <div className="service-stat-card">
                    <div className="service-stat-icon total">
                        <FaTools />
                    </div>
                    <div>
                        <span>Tổng dịch vụ</span>
                        <h2>{services.length}</h2>
                    </div>
                </div>

                <div className="service-stat-card">
                    <div className="service-stat-icon active">
                        <FaTools />
                    </div>
                    <div>
                        <span>Đang hoạt động</span>
                        <h2>{activeCount}</h2>
                    </div>
                </div>

                <div className="service-stat-card">
                    <div className="service-stat-icon inactive">
                        <FaTools />
                    </div>
                    <div>
                        <span>Ngừng hoạt động</span>
                        <h2>{inactiveCount}</h2>
                    </div>
                </div>
            </div>

            <div className="service-filter">
                <div className="service-search">
                    <FaSearch />
                    <input
                        type="text"
                        placeholder="Tìm kiếm dịch vụ..."
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                    />
                </div>

                <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                >
                    <option value="all">Tất cả danh mục</option>
                    {categories.map((item) => (
                        <option key={item.value} value={item.value}>
                            {item.label}
                        </option>
                    ))}
                </select>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="active">Đang hoạt động</option>
                    <option value="inactive">Ngừng hoạt động</option>
                </select>

                <button
                    className="service-refresh-btn"
                    onClick={fetchServices}
                    title="Làm mới"
                >
                    <FaSyncAlt />
                </button>
            </div>

            <div className="service-table-container">
                <div className="service-table-header">
                    <h3>Danh sách dịch vụ</h3>
                    <span>{filteredServices.length} dịch vụ</span>
                </div>

                {loading ? (
                    <div className="service-loading">
                        Đang tải danh sách dịch vụ...
                    </div>
                ) : filteredServices.length === 0 ? (
                    <div className="service-empty">
                        <FaTools />
                        <p>Không tìm thấy dịch vụ nào.</p>
                    </div>
                ) : (
                    <div className="service-table-scroll">
                        <table className="service-table">
                            <thead>
                                <tr>
                                    <th>STT</th>
                                    <th>Dịch vụ</th>
                                    <th>Danh mục</th>
                                    <th>Giá</th>
                                    <th>Thời gian</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredServices.map((service, index) => (
                                    <tr key={service._id}>
                                        <td>{index + 1}</td>

                                        <td>
                                            <div className="service-info">
                                                {service.image ? (
                                                    <img
                                                        src={service.image}
                                                        alt={service.name}
                                                        onError={(e) => {
                                                            e.currentTarget.style.display = "none";
                                                        }}
                                                    />
                                                ) : (
                                                    <div className="service-no-image">
                                                        <FaImage />
                                                    </div>
                                                )}

                                                <div>
                                                    <strong>{service.name}</strong>
                                                    <p>{service.description}</p>
                                                </div>
                                            </div>
                                        </td>

                                        <td>
                                            {getCategoryName(service.category)}
                                        </td>

                                        <td className="service-price">
                                            {formatPrice(service.price)}
                                        </td>

                                        <td>
                                            <span className="service-duration">
                                                <FaClock />
                                                {service.duration} phút
                                            </span>
                                        </td>

                                        <td>
                                            <button
                                                className={`service-status ${
                                                    service.status === "active"
                                                        ? "is-active"
                                                        : "is-inactive"
                                                }`}
                                                onClick={() =>
                                                    handleToggleStatus(service)
                                                }
                                                title="Nhấn để đổi trạng thái"
                                            >
                                                {service.status === "active"
                                                    ? "Hoạt động"
                                                    : "Ngừng hoạt động"}
                                            </button>
                                        </td>

                                        <td>
                                            <div className="service-actions">
                                                <button
                                                    className="service-edit-btn"
                                                    title="Chỉnh sửa"
                                                    onClick={() =>
                                                        openEditModal(service)
                                                    }
                                                >
                                                    <FaEdit />
                                                </button>

                                                <button
                                                    className="service-delete-btn"
                                                    title="Xóa"
                                                    onClick={() =>
                                                        handleDelete(service)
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

            {showModal && (
                <div
                    className="service-modal-overlay"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) closeModal();
                    }}
                >
                    <div className="service-modal">
                        <div className="service-modal-header">
                            <div>
                                <h2>
                                    {editingId
                                        ? "Cập nhật dịch vụ"
                                        : "Thêm dịch vụ mới"}
                                </h2>
                                <p>Nhập thông tin dịch vụ bên dưới.</p>
                            </div>

                            <button
                                onClick={closeModal}
                                disabled={saving}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            <div className="service-form-group">
                                <label>Tên dịch vụ *</label>
                                <input
                                    name="name"
                                    value={form.name}
                                    onChange={handleChange}
                                    placeholder="Nhập tên dịch vụ"
                                    required
                                />
                            </div>

                            <div className="service-form-group">
                                <label>Mô tả *</label>
                                <textarea
                                    name="description"
                                    value={form.description}
                                    onChange={handleChange}
                                    placeholder="Mô tả chi tiết dịch vụ"
                                    rows="3"
                                    required
                                />
                            </div>

                            <div className="service-form-row">
                                <div className="service-form-group">
                                    <label>Giá dịch vụ (VNĐ) *</label>
                                    <input
                                        type="number"
                                        name="price"
                                        min="0"
                                        value={form.price}
                                        onChange={handleChange}
                                        placeholder="Ví dụ: 200000"
                                        required
                                    />
                                </div>

                                <div className="service-form-group">
                                    <label>Thời gian (phút) *</label>
                                    <input
                                        type="number"
                                        name="duration"
                                        min="1"
                                        step="1"
                                        value={form.duration}
                                        onChange={handleChange}
                                        placeholder="Ví dụ: 60"
                                        required
                                    />
                                </div>
                            </div>

                            <div className="service-form-group">
                                <label>Danh mục *</label>
                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                    required
                                >
                                    {categories.map((item) => (
                                        <option
                                            key={item.value}
                                            value={item.value}
                                        >
                                            {item.label}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="service-form-group">
                                <label>Đường dẫn hình ảnh</label>
                                <input
                                    name="image"
                                    value={form.image}
                                    onChange={handleChange}
                                    placeholder="https://example.com/image.jpg"
                                />
                            </div>

                            {form.image && (
                                <div className="service-image-preview">
                                    <img
                                        src={form.image}
                                        alt="Xem trước"
                                        onError={(e) => {
                                            e.currentTarget.style.display = "none";
                                        }}
                                    />
                                </div>
                            )}

                            <div className="service-form-group">
                                <label>Trạng thái</label>
                                <select
                                    name="status"
                                    value={form.status}
                                    onChange={handleChange}
                                >
                                    <option value="active">
                                        Đang hoạt động
                                    </option>
                                    <option value="inactive">
                                        Ngừng hoạt động
                                    </option>
                                </select>
                            </div>

                            {error && (
                                <div className="service-alert error">
                                    {error}
                                </div>
                            )}

                            <div className="service-modal-actions">
                                <button
                                    type="button"
                                    className="service-cancel-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="service-save-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Đang lưu..."
                                        : editingId
                                            ? "Lưu thay đổi"
                                            : "Thêm dịch vụ"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ManageServices;
