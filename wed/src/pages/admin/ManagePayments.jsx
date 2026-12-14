
import React, { useEffect, useMemo, useState } from "react";
import api from "../../services/api";
import {
    FaMoneyBillWave,
    FaClock,
    FaCheckCircle,
    FaTimesCircle,
    FaUndo,
    FaSearch,
    FaSyncAlt,
    FaEye,
    FaTimes,
    FaCreditCard,
    FaUniversity,
    FaUser,
    FaCar,
    FaCalendarAlt,
    FaReceipt
} from "react-icons/fa";

import "./ManagePayments.css";

function ManagePayments() {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [updatingId, setUpdatingId] = useState(null);
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [methodFilter, setMethodFilter] = useState("all");
    const [selectedPayment, setSelectedPayment] = useState(null);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Lấy danh sách thanh toán
    const fetchPayments = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/payments");

            const data =
                response.data?.payments ||
                response.data?.data?.payments ||
                [];

            setPayments(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Lỗi tải thanh toán:", err);

            setError(
                err.response?.data?.message ||
                "Không thể tải danh sách thanh toán."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPayments();
    }, []);

    // Thống kê
    const stats = useMemo(() => {
        return {
            total: payments.length,
            pending: payments.filter(p => p.status === "pending").length,
            paid: payments.filter(p => p.status === "paid").length,
            failed: payments.filter(p => p.status === "failed").length,
            refunded: payments.filter(p => p.status === "refunded").length,
            revenue: payments
                .filter(p => p.status === "paid")
                .reduce((sum, p) => sum + Number(p.amount || 0), 0)
        };
    }, [payments]);

    // Lọc và tìm kiếm
    const filteredPayments = useMemo(() => {
        return payments.filter(payment => {
            const customer = payment.user?.name || "";
            const email = payment.user?.email || "";
            const transactionCode = payment.transactionCode || "";
            const bookingId =
                payment.booking?._id ||
                payment.booking ||
                "";

            const keyword = search.trim().toLowerCase();

            const matchesSearch =
                !keyword ||
                customer.toLowerCase().includes(keyword) ||
                email.toLowerCase().includes(keyword) ||
                transactionCode.toLowerCase().includes(keyword) ||
                String(bookingId).toLowerCase().includes(keyword) ||
                String(payment._id || "").toLowerCase().includes(keyword);

            const matchesStatus =
                statusFilter === "all" ||
                payment.status === statusFilter;

            const matchesMethod =
                methodFilter === "all" ||
                payment.method === methodFilter;

            return matchesSearch && matchesStatus && matchesMethod;
        });
    }, [payments, search, statusFilter, methodFilter]);

    // Định dạng tiền
    const formatCurrency = (amount) => {
        return Number(amount || 0).toLocaleString("vi-VN") + " ₫";
    };

    // Định dạng ngày
    const formatDate = (date) => {
        if (!date) return "Chưa cập nhật";

        const parsedDate = new Date(date);

        if (Number.isNaN(parsedDate.getTime())) {
            return "Chưa cập nhật";
        }

        return parsedDate.toLocaleString("vi-VN");
    };

    // Tên trạng thái
    const getStatusLabel = (status) => {
        const labels = {
            pending: "Chờ thanh toán",
            paid: "Đã thanh toán",
            failed: "Thất bại",
            refunded: "Đã hoàn tiền"
        };

        return labels[status] || status || "Không xác định";
    };

    // Tên phương thức
    const getMethodLabel = (method) => {
        const labels = {
            cash: "Tiền mặt",
            bank: "Chuyển khoản"
        };

        return labels[method] || method || "Chưa xác định";
    };

    // Trạng thái được phép chuyển
    const getAvailableStatuses = (status) => {
        if (status === "pending") {
            return ["paid", "failed"];
        }

        if (status === "paid") {
            return ["refunded"];
        }

        return [];
    };

    // Cập nhật trạng thái
    const handleUpdateStatus = async (payment, newStatus) => {
        if (!newStatus || newStatus === payment.status) return;

        const confirmMessage =
            `Bạn có chắc chắn muốn chuyển trạng thái thanh toán thành "${getStatusLabel(newStatus)}"?`;

        if (!window.confirm(confirmMessage)) return;

        try {
            setUpdatingId(payment._id);
            setError("");
            setSuccess("");

            await api.patch(`/payments/${payment._id}/status`, {
                status: newStatus
            });

            setSuccess("Cập nhật trạng thái thanh toán thành công.");

            await fetchPayments();

            if (selectedPayment?._id === payment._id) {
                const detailResponse = await api.get(
                    `/payments/${payment._id}`
                );

                setSelectedPayment(
                    detailResponse.data?.payment ||
                    detailResponse.data
                );
            }
        } catch (err) {
            console.error("Lỗi cập nhật thanh toán:", err);

            setError(
                err.response?.data?.message ||
                "Không thể cập nhật trạng thái thanh toán."
            );
        } finally {
            setUpdatingId(null);
        }
    };

    const getBooking = (payment) => {
        return typeof payment.booking === "object"
            ? payment.booking
            : {};
    };

    const getVehicle = (payment) => {
        const booking = getBooking(payment);
        return booking.vehicle || {};
    };

    const getService = (payment) => {
        const booking = getBooking(payment);
        return booking.service || {};
    };

    const getCustomer = (payment) => {
        return typeof payment.user === "object"
            ? payment.user
            : {};
    };

    return (
        <div className="manage-payments">

            {/* HEADER */}
            <div className="payments-header">
                <div>
                    <span className="payments-breadcrumb">
                        Admin / Quản lý thanh toán
                    </span>

                    <h1>Quản lý thanh toán</h1>

                    <p>
                        Theo dõi và quản lý giao dịch thanh toán của khách hàng.
                    </p>
                </div>

                <button
                    className="payments-refresh"
                    onClick={fetchPayments}
                    disabled={loading}
                >
                    <FaSyncAlt className={loading ? "spinning" : ""} />
                    Làm mới
                </button>
            </div>

            {/* NOTIFICATIONS */}
            {error && (
                <div className="payments-alert error">
                    <FaTimesCircle />
                    {error}
                    <button onClick={() => setError("")}>
                        <FaTimes />
                    </button>
                </div>
            )}

            {success && (
                <div className="payments-alert success">
                    <FaCheckCircle />
                    {success}
                    <button onClick={() => setSuccess("")}>
                        <FaTimes />
                    </button>
                </div>
            )}

            {/* STATISTICS */}
            <div className="payments-stats">

                <div className="payments-stat-card">
                    <div className="payments-stat-icon blue">
                        <FaReceipt />
                    </div>
                    <div>
                        <span>Tổng giao dịch</span>
                        <h3>{loading ? "--" : stats.total}</h3>
                    </div>
                </div>

                <div className="payments-stat-card">
                    <div className="payments-stat-icon orange">
                        <FaClock />
                    </div>
                    <div>
                        <span>Chờ thanh toán</span>
                        <h3>{loading ? "--" : stats.pending}</h3>
                    </div>
                </div>

                <div className="payments-stat-card">
                    <div className="payments-stat-icon green">
                        <FaCheckCircle />
                    </div>
                    <div>
                        <span>Đã thanh toán</span>
                        <h3>{loading ? "--" : stats.paid}</h3>
                    </div>
                </div>

                <div className="payments-stat-card">
                    <div className="payments-stat-icon red">
                        <FaTimesCircle />
                    </div>
                    <div>
                        <span>Thất bại</span>
                        <h3>{loading ? "--" : stats.failed}</h3>
                    </div>
                </div>

                <div className="payments-stat-card">
                    <div className="payments-stat-icon purple">
                        <FaUndo />
                    </div>
                    <div>
                        <span>Đã hoàn tiền</span>
                        <h3>{loading ? "--" : stats.refunded}</h3>
                    </div>
                </div>

            </div>

            {/* REVENUE */}
            <div className="payments-revenue">
                <div className="revenue-icon">
                    <FaMoneyBillWave />
                </div>

                <div>
                    <span>Tổng tiền đã thanh toán</span>
                    <h2>
                        {loading ? "--" : formatCurrency(stats.revenue)}
                    </h2>
                    <small>Chỉ tính các giao dịch có trạng thái đã thanh toán.</small>
                </div>
            </div>

            {/* FILTERS */}
            <div className="payments-filter-panel">

                <div className="payments-search">
                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Tìm khách hàng, email, mã giao dịch..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="all">Tất cả trạng thái</option>
                    <option value="pending">Chờ thanh toán</option>
                    <option value="paid">Đã thanh toán</option>
                    <option value="failed">Thất bại</option>
                    <option value="refunded">Đã hoàn tiền</option>
                </select>

                <select
                    value={methodFilter}
                    onChange={(e) => setMethodFilter(e.target.value)}
                >
                    <option value="all">Tất cả phương thức</option>
                    <option value="cash">Tiền mặt</option>
                    <option value="bank">Chuyển khoản</option>
                </select>

            </div>

            {/* TABLE */}
            <div className="payments-table-panel">

                <div className="payments-table-heading">
                    <div>
                        <h2>Danh sách giao dịch</h2>
                        <p>
                            Tìm thấy {filteredPayments.length} giao dịch
                        </p>
                    </div>
                </div>

                {loading ? (
                    <div className="payments-loading">
                        <FaSyncAlt className="spinning" />
                        <p>Đang tải dữ liệu thanh toán...</p>
                    </div>
                ) : filteredPayments.length === 0 ? (
                    <div className="payments-empty">
                        <FaReceipt />
                        <h3>Không tìm thấy giao dịch</h3>
                        <p>Chưa có dữ liệu hoặc không có kết quả phù hợp.</p>
                    </div>
                ) : (
                    <div className="payments-table-scroll">
                        <table className="payments-table">
                            <thead>
                                <tr>
                                    <th>Khách hàng</th>
                                    <th>Mã giao dịch</th>
                                    <th>Số tiền</th>
                                    <th>Phương thức</th>
                                    <th>Ngày tạo</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredPayments.map(payment => {
                                    const customer = getCustomer(payment);
                                    const availableStatuses =
                                        getAvailableStatuses(payment.status);

                                    return (
                                        <tr key={payment._id}>
                                            <td>
                                                <div className="payment-customer">
                                                    <div className="payment-customer-avatar">
                                                        {(customer.name || "K").charAt(0).toUpperCase()}
                                                    </div>

                                                    <div>
                                                        <strong>
                                                            {customer.name || "Khách hàng"}
                                                        </strong>
                                                        <small>
                                                            {customer.email || "Không có email"}
                                                        </small>
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="payment-code">
                                                    {payment.transactionCode ||
                                                        String(payment._id).slice(-8).toUpperCase()}
                                                </span>
                                            </td>

                                            <td className="payment-amount">
                                                {formatCurrency(payment.amount)}
                                            </td>

                                            <td>
                                                <span className="payment-method">
                                                    {payment.method === "bank"
                                                        ? <FaUniversity />
                                                        : <FaMoneyBillWave />}
                                                    {getMethodLabel(payment.method)}
                                                </span>
                                            </td>

                                            <td>
                                                {formatDate(payment.createdAt)}
                                            </td>

                                            <td>
                                                <span className={`payment-status ${payment.status}`}>
                                                    {getStatusLabel(payment.status)}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="payment-actions">
                                                    <button
                                                        className="payment-detail-button"
                                                        title="Xem chi tiết"
                                                        onClick={() => setSelectedPayment(payment)}
                                                    >
                                                        <FaEye />
                                                    </button>

                                                    <select
                                                        className="payment-status-select"
                                                        value=""
                                                        disabled={
                                                            availableStatuses.length === 0 ||
                                                            updatingId === payment._id
                                                        }
                                                        onChange={(e) =>
                                                            handleUpdateStatus(
                                                                payment,
                                                                e.target.value
                                                            )
                                                        }
                                                    >
                                                        <option value="">
                                                            {updatingId === payment._id
                                                                ? "Đang cập nhật..."
                                                                : availableStatuses.length
                                                                    ? "Cập nhật"
                                                                    : "Không thể đổi"}
                                                        </option>

                                                        {availableStatuses.map(status => (
                                                            <option
                                                                key={status}
                                                                value={status}
                                                            >
                                                                {getStatusLabel(status)}
                                                            </option>
                                                        ))}
                                                    </select>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* DETAIL MODAL */}
            {selectedPayment && (
                <div
                    className="payment-detail-overlay"
                    onClick={() => setSelectedPayment(null)}
                >
                    <div
                        className="payment-detail-modal"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="payment-detail-header">
                            <div>
                                <span>CHI TIẾT GIAO DỊCH</span>
                                <h2>Thông tin thanh toán</h2>
                            </div>

                            <button
                                onClick={() => setSelectedPayment(null)}
                            >
                                <FaTimes />
                            </button>
                        </div>

                        <div className="payment-detail-body">

                            <div className="payment-detail-total">
                                <span>Số tiền giao dịch</span>
                                <h2>
                                    {formatCurrency(selectedPayment.amount)}
                                </h2>

                                <span className={`payment-status ${selectedPayment.status}`}>
                                    {getStatusLabel(selectedPayment.status)}
                                </span>
                            </div>

                            <div className="payment-detail-section">
                                <h3>
                                    <FaUser /> Thông tin khách hàng
                                </h3>

                                <div className="payment-detail-row">
                                    <span>Họ tên</span>
                                    <strong>
                                        {getCustomer(selectedPayment).name || "Chưa có"}
                                    </strong>
                                </div>

                                <div className="payment-detail-row">
                                    <span>Email</span>
                                    <strong>
                                        {getCustomer(selectedPayment).email || "Chưa có"}
                                    </strong>
                                </div>
                            </div>

                            <div className="payment-detail-section">
                                <h3>
                                    <FaCar /> Thông tin lịch đặt
                                </h3>

                                <div className="payment-detail-row">
                                    <span>Dịch vụ</span>
                                    <strong>
                                        {getService(selectedPayment).name || "Chưa có"}
                                    </strong>
                                </div>

                                <div className="payment-detail-row">
                                    <span>Xe</span>
                                    <strong>
                                        {getVehicle(selectedPayment).licensePlate ||
                                            getVehicle(selectedPayment).plateNumber ||
                                            getVehicle(selectedPayment).name ||
                                            "Chưa có"}
                                    </strong>
                                </div>

                                <div className="payment-detail-row">
                                    <span>Mã lịch đặt</span>
                                    <strong>
                                        {getBooking(selectedPayment)._id || "Chưa có"}
                                    </strong>
                                </div>
                            </div>

                            <div className="payment-detail-section">
                                <h3>
                                    <FaCreditCard /> Thông tin giao dịch
                                </h3>

                                <div className="payment-detail-row">
                                    <span>Mã giao dịch</span>
                                    <strong>
                                        {selectedPayment.transactionCode ||
                                        `AC${String(selectedPayment._id).slice(-8).toUpperCase()}`}
                                    </strong>
                                </div>

                                <div className="payment-detail-row">
                                    <span>Phương thức</span>
                                    <strong>
                                        {getMethodLabel(selectedPayment.method)}
                                    </strong>
                                </div>

                                <div className="payment-detail-row">
                                    <span>Ngày tạo</span>
                                    <strong>
                                        {formatDate(selectedPayment.createdAt)}
                                    </strong>
                                </div>

                                <div className="payment-detail-row">
                                    <span>Ngày thanh toán</span>
                                    <strong>
                                        {formatDate(selectedPayment.paidAt)}
                                    </strong>
                                </div>

                                <div className="payment-detail-row">
                                    <span>Ghi chú</span>
                                    <strong>
                                        {selectedPayment.note || "Không có"}
                                    </strong>
                                </div>
                            </div>

                        </div>

                        <div className="payment-detail-footer">
                            <button
                                onClick={() => setSelectedPayment(null)}
                            >
                                Đóng
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default ManagePayments;
