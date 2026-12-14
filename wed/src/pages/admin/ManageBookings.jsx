
import React, { useEffect, useMemo, useState } from "react";
import {
    FaCalendarAlt,
    FaSearch,
    FaSyncAlt,
    FaEye,
    FaTimes,
    FaCar,
    FaUser,
    FaTools,
    FaMoneyBillWave,
    FaTrash
} from "react-icons/fa";

import api from "../../services/api";
import "./ManageBookings.css";

const statusLabels = {
    pending: "Chờ xác nhận",
    confirmed: "Đã xác nhận",
    inProgress: "Đang thực hiện",
    completed: "Hoàn thành",
    cancelled: "Đã hủy"
};

const ManageBookings = () => {
    const [bookings, setBookings] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [keyword, setKeyword] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [updatingId, setUpdatingId] = useState(null);
    const [deletingId, setDeletingId] = useState(null);

    // ======================================
    // ĐỊNH DẠNG NGÀY
    // ======================================
    const formatDate = (date) => {
        if (!date) return "Chưa có";

        return new Date(date).toLocaleDateString("vi-VN");
    };

    // ======================================
    // ĐỊNH DẠNG TIỀN
    // ======================================
    const formatCurrency = (amount) => {
        return Number(amount || 0).toLocaleString("vi-VN") + " đ";
    };

    // ======================================
    // LẤY DANH SÁCH BOOKING
    // ======================================
    const fetchBookings = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/bookings");

            const data =
                response.data.bookings ||
                response.data.data ||
                response.data;

            setBookings(Array.isArray(data) ? data : []);

        } catch (err) {
            console.error("Lỗi lấy danh sách Booking:", err);

            setError(
                err.response?.data?.message ||
                "Không thể tải danh sách lịch đặt."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBookings();
    }, []);

    // ======================================
    // CẬP NHẬT TRẠNG THÁI BOOKING
    // ======================================
    const handleUpdateStatus = async (bookingId, status) => {
        try {
            setUpdatingId(bookingId);
            setError("");

            const response = await api.patch(
                `/bookings/${bookingId}/status`,
                { status }
            );

            const updatedBooking =
                response.data.booking || response.data.data;

            setBookings((prev) =>
                prev.map((item) =>
                    item._id === bookingId
                        ? updatedBooking || { ...item, status }
                        : item
                )
            );

            if (selectedBooking?._id === bookingId) {
                setSelectedBooking((prev) => ({
                    ...prev,
                    ...(updatedBooking || {}),
                    status
                }));
            }

        } catch (err) {
            console.error("Lỗi cập nhật trạng thái:", err);

            alert(
                err.response?.data?.message ||
                "Không thể cập nhật trạng thái lịch đặt."
            );

            fetchBookings();
        } finally {
            setUpdatingId(null);
        }
    };

    // ======================================
    // XÓA VĨNH VIỄN BOOKING
    // ======================================
    const handleDeleteBooking = async (booking) => {
        const customerName =
            booking.user?.name || "khách hàng";

        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa vĩnh viễn lịch đặt của ${customerName}?\n\n` +
            "Thao tác này không thể hoàn tác."
        );

        if (!confirmed) return;

        try {
            setDeletingId(booking._id);
            setError("");

            await api.delete(`/bookings/${booking._id}`);

            // Xóa Booking khỏi danh sách hiển thị
            setBookings((prev) =>
                prev.filter((item) => item._id !== booking._id)
            );

            // Đóng chi tiết nếu đang xem Booking vừa xóa
            if (selectedBooking?._id === booking._id) {
                setSelectedBooking(null);
            }

            alert("Xóa lịch đặt thành công!");

        } catch (err) {
            console.error("Lỗi xóa Booking:", err);

            alert(
                err.response?.data?.message ||
                "Không thể xóa lịch đặt. Vui lòng thử lại."
            );

        } finally {
            setDeletingId(null);
        }
    };

    // ======================================
    // TÌM KIẾM VÀ LỌC BOOKING
    // ======================================
    const filteredBookings = useMemo(() => {
        return bookings.filter((booking) => {
            const searchText = keyword.toLowerCase().trim();

            const customerName =
                booking.user?.name || "";

            const email =
                booking.user?.email || "";

            const vehicleName =
                booking.vehicle?.name ||
                booking.vehicle?.model ||
                booking.vehicle?.licensePlate ||
                "";

            const serviceName =
                booking.service?.name || "";

            const matchesKeyword =
                !searchText ||
                customerName.toLowerCase().includes(searchText) ||
                email.toLowerCase().includes(searchText) ||
                vehicleName.toLowerCase().includes(searchText) ||
                serviceName.toLowerCase().includes(searchText);

            const matchesStatus =
                statusFilter === "all" ||
                booking.status === statusFilter;

            return matchesKeyword && matchesStatus;
        });
    }, [bookings, keyword, statusFilter]);

    // ======================================
    // THỐNG KÊ
    // ======================================
    const stats = useMemo(() => {
        return {
            total: bookings.length,
            pending: bookings.filter(
                (item) => item.status === "pending"
            ).length,
            confirmed: bookings.filter(
                (item) => item.status === "confirmed"
            ).length,
            completed: bookings.filter(
                (item) => item.status === "completed"
            ).length,
            cancelled: bookings.filter(
                (item) => item.status === "cancelled"
            ).length
        };
    }, [bookings]);

    // ======================================
    // HIỂN THỊ TRẠNG THÁI
    // ======================================
    const renderStatus = (status) => {
        return (
            <span className={`booking-status status-${status}`}>
                {statusLabels[status] || status}
            </span>
        );
    };

    // ======================================
    // GIAO DIỆN
    // ======================================
    return (
        <div className="manage-bookings">

            <div className="booking-page-header">
                <div>
                    <h2>Quản lý đặt lịch</h2>
                    <p>Quản lý và theo dõi lịch đặt dịch vụ của khách hàng.</p>
                </div>

                <button
                    className="booking-refresh-btn"
                    onClick={fetchBookings}
                    disabled={loading}
                >
                    <FaSyncAlt className={loading ? "spinning" : ""} />
                    Làm mới
                </button>
            </div>

            {/* THỐNG KÊ */}
            <div className="booking-stats">

                <div className="booking-stat-card">
                    <FaCalendarAlt />
                    <div>
                        <h3>{stats.total}</h3>
                        <p>Tổng lịch đặt</p>
                    </div>
                </div>

                <div className="booking-stat-card">
                    <FaCalendarAlt />
                    <div>
                        <h3>{stats.pending}</h3>
                        <p>Chờ xác nhận</p>
                    </div>
                </div>

                <div className="booking-stat-card">
                    <FaCalendarAlt />
                    <div>
                        <h3>{stats.confirmed}</h3>
                        <p>Đã xác nhận</p>
                    </div>
                </div>

                <div className="booking-stat-card">
                    <FaCalendarAlt />
                    <div>
                        <h3>{stats.completed}</h3>
                        <p>Hoàn thành</p>
                    </div>
                </div>

                <div className="booking-stat-card">
                    <FaTimes />
                    <div>
                        <h3>{stats.cancelled}</h3>
                        <p>Đã hủy</p>
                    </div>
                </div>

            </div>

            {/* TÌM KIẾM VÀ LỌC */}
            <div className="booking-toolbar">

                <div className="booking-search">
                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Tìm tên khách hàng, email, xe, dịch vụ..."
                        value={keyword}
                        onChange={(e) => setKeyword(e.target.value)}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="booking-filter"
                >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="pending">Chờ xác nhận</option>
                    <option value="confirmed">Đã xác nhận</option>
                    <option value="inProgress">Đang thực hiện</option>
                    <option value="completed">Hoàn thành</option>
                    <option value="cancelled">Đã hủy</option>
                </select>

            </div>

            {/* THÔNG BÁO LỖI */}
            {error && (
                <div className="booking-error">
                    {error}
                </div>
            )}

            {/* BẢNG BOOKING */}
            <div className="booking-table-container">

                {loading ? (
                    <div className="booking-loading">
                        <FaSyncAlt className="spinning" />
                        <p>Đang tải danh sách lịch đặt...</p>
                    </div>
                ) : filteredBookings.length === 0 ? (
                    <div className="booking-empty">
                        <FaCalendarAlt />
                        <p>Không tìm thấy lịch đặt nào.</p>
                    </div>
                ) : (

                    <table className="booking-table">

                        <thead>
                            <tr>
                                <th>Khách hàng</th>
                                <th>Xe</th>
                                <th>Dịch vụ</th>
                                <th>Ngày đặt</th>
                                <th>Giờ</th>
                                <th>Trạng thái</th>
                                <th>Thao tác</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredBookings.map((booking) => (
                                <tr key={booking._id}>

                                    <td>
                                        <div className="booking-customer">
                                            <strong>
                                                {booking.user?.name || "Khách hàng"}
                                            </strong>

                                            <small>
                                                {booking.user?.email || ""}
                                            </small>
                                        </div>
                                    </td>

                                    <td>
                                        {booking.vehicle?.name ||
                                            booking.vehicle?.model ||
                                            booking.vehicle?.licensePlate ||
                                            "Chưa có thông tin"}
                                    </td>

                                    <td>
                                        {booking.service?.name || "Chưa có dịch vụ"}
                                    </td>

                                    <td>
                                        {formatDate(booking.bookingDate)}
                                    </td>

                                    <td>
                                        {booking.bookingTime || "--:--"}
                                    </td>

                                    <td>
                                        {renderStatus(booking.status)}
                                    </td>

                                    <td>
                                        <div className="booking-actions">

                                            <button
                                                className="booking-detail-btn"
                                                title="Xem chi tiết"
                                                onClick={() =>
                                                    setSelectedBooking(booking)
                                                }
                                            >
                                                <FaEye />
                                            </button>

                                            <select
                                                className="booking-status-select"
                                                value={booking.status}
                                                disabled={
                                                    updatingId === booking._id ||
                                                    deletingId === booking._id
                                                }
                                                onChange={(e) =>
                                                    handleUpdateStatus(
                                                        booking._id,
                                                        e.target.value
                                                    )
                                                }
                                            >
                                                <option value="pending">
                                                    Chờ xác nhận
                                                </option>

                                                <option value="confirmed">
                                                    Đã xác nhận
                                                </option>

                                                <option value="inProgress">
                                                    Đang thực hiện
                                                </option>

                                                <option value="completed">
                                                    Hoàn thành
                                                </option>

                                                <option value="cancelled">
                                                    Đã hủy
                                                </option>
                                            </select>

                                            {/* NÚT XÓA */}
                                            <button
                                                className="booking-delete-btn"
                                                title="Xóa lịch đặt"
                                                disabled={
                                                    deletingId === booking._id ||
                                                    updatingId === booking._id
                                                }
                                                onClick={() =>
                                                    handleDeleteBooking(booking)
                                                }
                                            >
                                                {deletingId === booking._id ? (
                                                    <FaSyncAlt className="spinning" />
                                                ) : (
                                                    <FaTrash />
                                                )}
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>
                )}

            </div>

            {/* MODAL CHI TIẾT BOOKING */}
            {selectedBooking && (
                <div
                    className="booking-modal-overlay"
                    onClick={() => setSelectedBooking(null)}
                >
                    <div
                        className="booking-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <div className="booking-modal-header">
                            <h3>Chi tiết lịch đặt</h3>

                            <button
                                onClick={() => setSelectedBooking(null)}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="booking-modal-body">

                            <div className="booking-detail-item">
                                <FaUser />
                                <div>
                                    <label>Khách hàng</label>
                                    <strong>
                                        {selectedBooking.user?.name || "Chưa có"}
                                    </strong>
                                </div>
                            </div>

                            <div className="booking-detail-item">
                                <FaUser />
                                <div>
                                    <label>Email</label>
                                    <strong>
                                        {selectedBooking.user?.email || "Chưa có"}
                                    </strong>
                                </div>
                            </div>

                            <div className="booking-detail-item">
                                <FaCar />
                                <div>
                                    <label>Phương tiện</label>
                                    <strong>
                                        {selectedBooking.vehicle?.name ||
                                            selectedBooking.vehicle?.model ||
                                            selectedBooking.vehicle?.licensePlate ||
                                            "Chưa có"}
                                    </strong>
                                </div>
                            </div>

                            <div className="booking-detail-item">
                                <FaTools />
                                <div>
                                    <label>Dịch vụ</label>
                                    <strong>
                                        {selectedBooking.service?.name || "Chưa có"}
                                    </strong>
                                </div>
                            </div>

                            <div className="booking-detail-item">
                                <FaCalendarAlt />
                                <div>
                                    <label>Ngày đặt</label>
                                    <strong>
                                        {formatDate(selectedBooking.bookingDate)}
                                    </strong>
                                </div>
                            </div>

                            <div className="booking-detail-item">
                                <FaCalendarAlt />
                                <div>
                                    <label>Giờ đặt</label>
                                    <strong>
                                        {selectedBooking.bookingTime || "Chưa có"}
                                    </strong>
                                </div>
                            </div>

                            <div className="booking-detail-item">
                                <FaMoneyBillWave />
                                <div>
                                    <label>Giá dịch vụ</label>
                                    <strong>
                                        {formatCurrency(
                                            selectedBooking.service?.price
                                        )}
                                    </strong>
                                </div>
                            </div>

                            <div className="booking-detail-item">
                                <div>
                                    <label>Trạng thái</label>
                                    {renderStatus(selectedBooking.status)}
                                </div>
                            </div>

                            <div className="booking-note">
                                <label>Ghi chú</label>
                                <p>
                                    {selectedBooking.note || "Không có ghi chú."}
                                </p>
                            </div>

                        </div>

                        <div className="booking-modal-footer">

                            <button
                                className="booking-close-btn"
                                onClick={() => setSelectedBooking(null)}
                            >
                                Đóng
                            </button>

                            <button
                                className="booking-delete-btn modal-delete-btn"
                                disabled={deletingId === selectedBooking._id}
                                onClick={() =>
                                    handleDeleteBooking(selectedBooking)
                                }
                            >
                                <FaTrash />
                                Xóa lịch đặt
                            </button>

                        </div>

                    </div>
                </div>
            )}

        </div>
    );
};

export default ManageBookings;
