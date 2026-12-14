
import React, { useEffect, useState } from "react";
import {
    getMyVehicles,
    createVehicle,
    updateVehicle,
    deleteVehicle
} from "../services/vehicleService";

import "./Vehicles.css";

const initialForm = {
    brand: "",
    model: "",
    licensePlate: "",
    color: "",
    year: ""
};

function Vehicles() {
    const [vehicles, setVehicles] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState("");
    const [showForm, setShowForm] = useState(false);

    // Tải danh sách xe
    const fetchVehicles = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getMyVehicles();
            setVehicles(data.vehicles || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể tải danh sách xe."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchVehicles();
    }, []);

    // Thay đổi dữ liệu form
    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    // Mở form thêm xe
    const handleAdd = () => {
        setForm(initialForm);
        setEditingId(null);
        setShowForm(true);
        setError("");
    };

    // Mở form sửa xe
    const handleEdit = (vehicle) => {
        setForm({
            brand: vehicle.brand || "",
            model: vehicle.model || "",
            licensePlate: vehicle.licensePlate || "",
            color: vehicle.color || "",
            year: vehicle.year || ""
        });

        setEditingId(vehicle._id);
        setShowForm(true);
        setError("");
    };

    // Thêm hoặc cập nhật xe
    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setSaving(true);
            setError("");

            const vehicleData = {
                brand: form.brand.trim(),
                model: form.model.trim(),
                licensePlate: form.licensePlate.trim().toUpperCase(),
                color: form.color.trim(),
                year: form.year === "" ? undefined : Number(form.year)
            };

            if (editingId) {
                await updateVehicle(editingId, vehicleData);
                alert("Cập nhật xe thành công!");
            } else {
                await createVehicle(vehicleData);
                alert("Thêm xe thành công!");
            }

            setShowForm(false);
            setForm(initialForm);
            setEditingId(null);

            await fetchVehicles();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể lưu thông tin xe."
            );
        } finally {
            setSaving(false);
        }
    };

    // Xóa xe
    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Bạn có chắc chắn muốn xóa xe này không?"
        );

        if (!confirmed) return;

        try {
            await deleteVehicle(id);
            alert("Xóa xe thành công!");
            await fetchVehicles();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Không thể xóa xe."
            );
        }
    };

    return (
        <div className="vehicles-page">
            <div className="vehicles-container">

                <div className="vehicles-heading">
                    <div>
                        <span className="vehicles-subtitle">
                            AUTO CARE
                        </span>
                        <h1>Quản lý xe của tôi</h1>
                        <p>Quản lý thông tin các phương tiện của bạn.</p>
                    </div>

                    <button
                        className="vehicle-add-btn"
                        onClick={handleAdd}
                    >
                        + Thêm xe mới
                    </button>
                </div>

                {error && (
                    <div className="vehicle-error">
                        {error}
                    </div>
                )}

                {showForm && (
                    <div className="vehicle-form-card">
                        <h2>
                            {editingId ? "Cập nhật xe" : "Thêm xe mới"}
                        </h2>

                        <form onSubmit={handleSubmit}>
                            <div className="vehicle-form-grid">

                                <div className="vehicle-field">
                                    <label>Hãng xe *</label>
                                    <input
                                        name="brand"
                                        value={form.brand}
                                        onChange={handleChange}
                                        placeholder="Ví dụ: VinFast"
                                        required
                                    />
                                </div>

                                <div className="vehicle-field">
                                    <label>Mẫu xe *</label>
                                    <input
                                        name="model"
                                        value={form.model}
                                        onChange={handleChange}
                                        placeholder="Ví dụ: VF5"
                                        required
                                    />
                                </div>

                                <div className="vehicle-field">
                                    <label>Biển số xe *</label>
                                    <input
                                        name="licensePlate"
                                        value={form.licensePlate}
                                        onChange={handleChange}
                                        placeholder="Ví dụ: 79A12345"
                                        required
                                    />
                                </div>

                                <div className="vehicle-field">
                                    <label>Màu xe</label>
                                    <input
                                        name="color"
                                        value={form.color}
                                        onChange={handleChange}
                                        placeholder="Ví dụ: Trắng"
                                    />
                                </div>

                                <div className="vehicle-field">
                                    <label>Năm sản xuất</label>
                                    <input
                                        type="number"
                                        name="year"
                                        value={form.year}
                                        onChange={handleChange}
                                        placeholder="Ví dụ: 2025"
                                        min="1900"
                                        max={new Date().getFullYear() + 1}
                                    />
                                </div>

                            </div>

                            <div className="vehicle-form-actions">
                                <button
                                    type="button"
                                    className="vehicle-cancel-btn"
                                    onClick={() => setShowForm(false)}
                                >
                                    Hủy
                                </button>

                                <button
                                    type="submit"
                                    className="vehicle-save-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? "Đang lưu..."
                                        : editingId
                                            ? "Cập nhật xe"
                                            : "Thêm xe"}
                                </button>
                            </div>
                        </form>
                    </div>
                )}

                <div className="vehicles-list-heading">
                    <h2>Danh sách xe</h2>
                    <span>{vehicles.length} phương tiện</span>
                </div>

                {loading ? (
                    <div className="vehicles-message">
                        Đang tải danh sách xe...
                    </div>
                ) : vehicles.length === 0 ? (
                    <div className="vehicles-empty">
                        <div className="vehicles-empty-icon">🚗</div>
                        <h3>Bạn chưa có xe nào</h3>
                        <p>Hãy thêm phương tiện để sử dụng dịch vụ.</p>
                        <button onClick={handleAdd}>
                            Thêm xe ngay
                        </button>
                    </div>
                ) : (
                    <div className="vehicles-grid">
                        {vehicles.map((vehicle) => (
                            <div
                                className="vehicle-card"
                                key={vehicle._id}
                            >
                                <div className="vehicle-card-top">
                                    <div className="vehicle-icon">
                                        🚘
                                    </div>

                                    <span className="vehicle-status">
                                        Đã đăng ký
                                    </span>
                                </div>

                                <h3>
                                    {vehicle.brand} {vehicle.model}
                                </h3>

                                <div className="vehicle-plate">
                                    {vehicle.licensePlate}
                                </div>

                                <div className="vehicle-info">
                                    <p>
                                        <span>Màu xe</span>
                                        <strong>
                                            {vehicle.color || "Chưa cập nhật"}
                                        </strong>
                                    </p>

                                    <p>
                                        <span>Năm sản xuất</span>
                                        <strong>
                                            {vehicle.year || "Chưa cập nhật"}
                                        </strong>
                                    </p>
                                </div>

                                <div className="vehicle-card-actions">
                                    <button
                                        className="vehicle-edit-btn"
                                        onClick={() => handleEdit(vehicle)}
                                    >
                                        Sửa
                                    </button>

                                    <button
                                        className="vehicle-delete-btn"
                                        onClick={() => handleDelete(vehicle._id)}
                                    >
                                        Xóa
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </div>
    );
}

export default Vehicles;
