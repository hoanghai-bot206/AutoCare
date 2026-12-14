
import React, { useEffect, useState } from "react";

import {
    FaCreditCard,
    FaMoneyBillWave,
    FaUniversity,
    FaSyncAlt,
    FaReceipt,
    FaCalendarAlt,
    FaCopy,
    FaCheckCircle,
    FaQrcode,
    FaTimes,
    FaCar
} from "react-icons/fa";

import {
    getMyPayments,
    createPayment
} from "../services/paymentService";

import { getMyBookings } from "../services/bookingService";

import "./MyPayments.css";

// Thông tin tài khoản nhận tiền
const BANK_INFO = {
    bankId: "MB",
    bankName: "MB Bank",
    accountNumber: "0364944914",
    accountName: "NGUYEN HOANG HAI"
};

// Định dạng tiền Việt Nam
const formatMoney = (amount) => {
    return new Intl.NumberFormat("vi-VN", {
        style: "currency",
        currency: "VND"
    }).format(amount || 0);
};

// Định dạng ngày
const formatDate = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleDateString("vi-VN");
};

// Lấy ID booking dù dữ liệu là object hoặc ID
const getBookingId = (booking) => {
    if (!booking) return "";

    return typeof booking === "object"
        ? booking._id
        : booking;
};

// Nội dung chuyển khoản riêng cho từng giao dịch
const getTransferContent = (paymentId) => {
    return `AC${paymentId.slice(-8).toUpperCase()}`;
};

function MyPayments() {
    const [payments, setPayments] = useState([]);
    const [bookings, setBookings] = useState([]);

    const [selectedMethods, setSelectedMethods] = useState({});

    const [activeQR, setActiveQR] = useState(null);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    // Tải dữ liệu thanh toán và lịch đặt
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [paymentResponse, bookingResponse] =
                await Promise.all([
                    getMyPayments(),
                    getMyBookings()
                ]);

            setPayments(paymentResponse.payments || []);
            setBookings(bookingResponse.bookings || []);

        } catch (err) {
            console.error("Lỗi tải dữ liệu thanh toán:", err);

            setError(
                err.response?.data?.message ||
                "Không thể tải dữ liệu thanh toán."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Chọn phương thức thanh toán
    const handleMethodChange = (bookingId, method) => {
        setSelectedMethods((prev) => ({
            ...prev,
            [bookingId]: method
        }));
    };

    // Danh sách lịch đặt chưa có thanh toán
    const unpaidBookings = bookings.filter((booking) => {
        const bookingId = getBookingId(booking);

        const hasPayment = payments.some(
            (payment) =>
                getBookingId(payment.booking) === bookingId
        );

        return (
            !hasPayment &&
            booking.status !== "cancelled" &&
            Number(booking.totalPrice) > 0
        );
    });

    // Tạo yêu cầu thanh toán
    const handleCreatePayment = async (booking) => {
        const bookingId = booking._id;

        const method = selectedMethods[bookingId] || "cash";

        try {
            setSubmitting(bookingId);
            setError("");
            setSuccess("");

            const response = await createPayment({
                bookingId,
                method
            });

            const payment = response.payment;

            if (!payment || !payment._id) {
                throw new Error(
                    "Không nhận được thông tin thanh toán từ máy chủ."
                );
            }

            if (method === "bank") {
                const amount = Number(payment.amount);

                const transferContent = getTransferContent(
                    payment._id
                );

                // Tạo QR VietQR động
                const qrUrl =
                    `https://img.vietqr.io/image/MB-0364944914-qr_only.png` +
                    `?amount=${amount}` +
                    `&addInfo=${encodeURIComponent(transferContent)}` +
                    `&accountName=${encodeURIComponent(BANK_INFO.accountName)}`;

                setActiveQR({
                    paymentId: payment._id,
                    amount,
                    transferContent,
                    qrUrl
                });

                setSuccess(
                    "Đã tạo yêu cầu chuyển khoản. Vui lòng quét mã QR."
                );

            } else {
                setSuccess(
                    "Đã tạo yêu cầu thanh toán tiền mặt thành công."
                );
            }

            await fetchData();

        } catch (err) {
            console.error("Lỗi tạo thanh toán:", err);

            setError(
                err.response?.data?.message ||
                err.message ||
                "Không thể tạo yêu cầu thanh toán."
            );
        } finally {
            setSubmitting("");
        }
    };

    // Tạo QR lại cho giao dịch đang chờ thanh toán
    const handleShowQR = (payment) => {
        const amount = Number(payment.amount);

        const transferContent = getTransferContent(
            payment._id
        );

        const qrUrl =
            `https://img.vietqr.io/image/MB-0364944914-qr_only.png` +
            `?amount=${amount}` +
            `&addInfo=${encodeURIComponent(transferContent)}` +
            `&accountName=${encodeURIComponent(BANK_INFO.accountName)}`;

        setActiveQR({
            paymentId: payment._id,
            amount,
            transferContent,
            qrUrl
        });
    };

    // Sao chép nội dung chuyển khoản
    const handleCopy = async (value) => {
        try {
            await navigator.clipboard.writeText(value);
            setSuccess("Đã sao chép nội dung chuyển khoản.");
        } catch (err) {
            console.error("Không thể sao chép:", err);
            setError("Không thể sao chép. Vui lòng sao chép thủ công.");
        }
    };

    // Trạng thái thanh toán
    const getStatus = (status) => {
        const statusMap = {
            pending: "Chờ thanh toán",
            paid: "Đã thanh toán",
            failed: "Thất bại",
            refunded: "Đã hoàn tiền"
        };

        return statusMap[status] || status;
    };

    // Tổng tiền đã thanh toán
    const totalPaid = payments
        .filter((payment) => payment.status === "paid")
        .reduce(
            (total, payment) => total + Number(payment.amount || 0),
            0
        );

    // Tổng tiền đang chờ
    const totalPending = payments
        .filter((payment) => payment.status === "pending")
        .reduce(
            (total, payment) => total + Number(payment.amount || 0),
            0
        );

    if (loading) {
        return (
            <div className="my-payments-page">
                <div className="payments-loading">
                    <FaSyncAlt className="payments-spinner" />
                    <p>Đang tải dữ liệu thanh toán...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="my-payments-page">

            {/* HEADER */}
            <div className="payments-heading">
                <div>
                    <span className="payments-subtitle">
                        AUTO CARE CUSTOMER
                    </span>

                    <h1>Quản lý thanh toán</h1>

                    <p>
                        Theo dõi lịch sử và trạng thái thanh toán dịch vụ.
                    </p>
                </div>

                <button
                    className="payments-refresh"
                    onClick={fetchData}
                >
                    <FaSyncAlt />
                    Làm mới
                </button>
            </div>

            {/* THÔNG BÁO */}
            {error && (
                <div className="payments-message error">
                    {error}
                </div>
            )}

            {success && (
                <div className="payments-message success">
                    {success}
                </div>
            )}

            {/* THỐNG KÊ */}
            <div className="payments-stat-grid">

                <div className="payments-stat-card">
                    <div className="payments-stat-icon blue">
                        <FaReceipt />
                    </div>

                    <div>
                        <span>Tổng giao dịch</span>
                        <h3>{payments.length}</h3>
                    </div>
                </div>

                <div className="payments-stat-card">
                    <div className="payments-stat-icon green">
                        <FaCheckCircle />
                    </div>

                    <div>
                        <span>Đã thanh toán</span>
                        <h3>{formatMoney(totalPaid)}</h3>
                    </div>
                </div>

                <div className="payments-stat-card">
                    <div className="payments-stat-icon orange">
                        <FaCreditCard />
                    </div>

                    <div>
                        <span>Đang chờ thanh toán</span>
                        <h3>{formatMoney(totalPending)}</h3>
                    </div>
                </div>

            </div>

            {/* DANH SÁCH CHƯA THANH TOÁN */}
            <section className="payments-section">

                <div className="payments-section-heading">
                    <div>
                        <h2>Thanh toán lịch đặt</h2>
                        <p>
                            Chọn phương thức thanh toán cho lịch hẹn của bạn.
                        </p>
                    </div>
                </div>

                {unpaidBookings.length === 0 ? (
                    <div className="payments-empty">
                        <FaReceipt />

                        <h3>Không có lịch đặt cần thanh toán</h3>

                        <p>
                            Các lịch đặt chưa thanh toán sẽ xuất hiện tại đây.
                        </p>
                    </div>
                ) : (
                    <div className="unpaid-booking-list">

                        {unpaidBookings.map((booking) => {
                            const method =
                                selectedMethods[booking._id] || "cash";

                            return (
                                <div
                                    className="unpaid-booking-card"
                                    key={booking._id}
                                >

                                    <div className="unpaid-booking-info">

                                        <h3>
                                            {booking.service?.name ||
                                                "Dịch vụ Auto Care"}
                                        </h3>

                                        <p>
                                            <FaCar />{" "}
                                            {booking.vehicle?.brand || ""}
                                            {" "}
                                            {booking.vehicle?.model || ""}
                                            {" - "}
                                            {booking.vehicle?.licensePlate || ""}
                                        </p>

                                        <p>
                                            <FaCalendarAlt />{" "}
                                            {formatDate(booking.bookingDate)}
                                            {" - "}
                                            {booking.bookingTime || ""}
                                        </p>

                                        <strong className="booking-total">
                                            {formatMoney(booking.totalPrice)}
                                        </strong>

                                    </div>

                                    <div className="unpaid-booking-action">

                                        <label>
                                            Phương thức thanh toán
                                        </label>

                                        <select
                                            value={method}
                                            onChange={(e) =>
                                                handleMethodChange(
                                                    booking._id,
                                                    e.target.value
                                                )
                                            }
                                        >
                                            <option value="cash">
                                                Tiền mặt
                                            </option>

                                            <option value="bank">
                                                Chuyển khoản MB Bank
                                            </option>
                                        </select>

                                        <button
                                            className="create-payment-button"
                                            disabled={
                                                submitting === booking._id
                                            }
                                            onClick={() =>
                                                handleCreatePayment(booking)
                                            }
                                        >
                                            {submitting === booking._id
                                                ? "Đang xử lý..."
                                                : method === "bank"
                                                    ? "Tạo mã QR thanh toán"
                                                    : "Thanh toán tiền mặt"}
                                        </button>

                                    </div>

                                </div>
                            );
                        })}

                    </div>
                )}

            </section>

            {/* LỊCH SỬ THANH TOÁN */}
            <section className="payments-section">

                <div className="payments-section-heading">
                    <div>
                        <h2>Lịch sử thanh toán</h2>
                        <p>Danh sách các giao dịch của bạn.</p>
                    </div>
                </div>

                {payments.length === 0 ? (
                    <div className="payments-empty">
                        <FaCreditCard />

                        <h3>Chưa có giao dịch nào</h3>

                        <p>
                            Lịch sử thanh toán sẽ được hiển thị tại đây.
                        </p>
                    </div>
                ) : (
                    <div className="payments-table-wrapper">

                        <table className="payments-table">

                            <thead>
                                <tr>
                                    <th>Dịch vụ</th>
                                    <th>Ngày đặt</th>
                                    <th>Số tiền</th>
                                    <th>Phương thức</th>
                                    <th>Trạng thái</th>
                                    <th>Thao tác</th>
                                </tr>
                            </thead>

                            <tbody>

                                {payments.map((payment) => (
                                    <tr key={payment._id}>

                                        <td>
                                            {payment.booking?.service?.name ||
                                                "Dịch vụ"}
                                        </td>

                                        <td>
                                            {formatDate(
                                                payment.booking?.bookingDate
                                            )}
                                        </td>

                                        <td className="payment-amount">
                                            {formatMoney(payment.amount)}
                                        </td>

                                        <td>
                                            {payment.method === "bank"
                                                ? "Chuyển khoản"
                                                : "Tiền mặt"}
                                        </td>

                                        <td>
                                            <span
                                                className={`payment-status ${payment.status}`}
                                            >
                                                {getStatus(payment.status)}
                                            </span>
                                        </td>

                                        <td>
                                            {payment.method === "bank" &&
                                                payment.status === "pending" && (
                                                    <button
                                                        className="show-qr-button"
                                                        onClick={() =>
                                                            handleShowQR(payment)
                                                        }
                                                    >
                                                        <FaQrcode />
                                                        Xem mã QR
                                                    </button>
                                                )}
                                        </td>

                                    </tr>
                                ))}

                            </tbody>

                        </table>

                    </div>
                )}

            </section>

            {/* QR PAYMENT MODAL */}
            {activeQR && (
                <div
                    className="payment-qr-overlay"
                    onClick={() => setActiveQR(null)}
                >

                    <div
                        className="payment-qr-modal"
                        onClick={(e) => e.stopPropagation()}
                    >

                        <button
                            className="payment-qr-close"
                            onClick={() => setActiveQR(null)}
                            aria-label="Đóng mã QR"
                        >
                            <FaTimes />
                        </button>

                        <div className="payment-qr-heading">
                            <FaQrcode />

                            <h2>Quét mã QR thanh toán</h2>

                            <p>
                                Sử dụng ứng dụng ngân hàng để quét mã.
                            </p>
                        </div>

                        <div className="payment-qr-image">
                            <img
                                src={activeQR.qrUrl}
                                alt="Mã QR thanh toán MB Bank"
                            />
                        </div>

                        <div className="payment-qr-amount">
                            <span>Số tiền cần thanh toán</span>

                            <strong>
                                {formatMoney(activeQR.amount)}
                            </strong>
                        </div>

                        <div className="payment-bank-info">

                            <div>
                                <span>Ngân hàng</span>
                                <strong>{BANK_INFO.bankName}</strong>
                            </div>

                            <div>
                                <span>Số tài khoản</span>
                                <strong>{BANK_INFO.accountNumber}</strong>
                            </div>

                            <div>
                                <span>Chủ tài khoản</span>
                                <strong>{BANK_INFO.accountName}</strong>
                            </div>

                            <div>
                                <span>Nội dung chuyển khoản</span>

                                <div className="payment-transfer-content">
                                    <strong>
                                        {activeQR.transferContent}
                                    </strong>

                                    <button
                                        onClick={() =>
                                            handleCopy(
                                                activeQR.transferContent
                                            )
                                        }
                                        title="Sao chép nội dung"
                                    >
                                        <FaCopy />
                                    </button>
                                </div>
                            </div>

                        </div>

                        <div className="payment-qr-note">
                            <FaUniversity />

                            <p>
                                Vui lòng chuyển đúng số tiền và nội dung
                                chuyển khoản để thuận tiện đối chiếu.
                            </p>
                        </div>

                        <div className="payment-qr-pending">
                            <FaCreditCard />

                            <span>
                                Trạng thái: Chờ xác nhận thanh toán
                            </span>
                        </div>

                        <button
                            className="payment-qr-done"
                            onClick={() => setActiveQR(null)}
                        >
                            Đóng
                        </button>

                    </div>

                </div>
            )}

        </div>
    );
}

export default MyPayments;
