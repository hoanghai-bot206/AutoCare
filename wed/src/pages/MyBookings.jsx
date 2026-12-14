
import React, { useEffect, useState } from "react";
import {
  FaCalendarAlt,
  FaCar,
  FaTools,
  FaClock,
  FaMoneyBillWave,
  FaTimesCircle,
  FaSyncAlt,
  FaClipboardList
} from "react-icons/fa";

import {
  getMyBookings,
  cancelBooking
} from "../services/bookingService";

import "./MyBookings.css";

function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cancellingId, setCancellingId] = useState(null);

  // Định dạng tiền Việt Nam
  const formatPrice = (price) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND"
    }).format(price || 0);
  };

  // Định dạng ngày
  const formatDate = (date) => {
    if (!date) return "Chưa có thông tin";

    return new Date(date).toLocaleDateString("vi-VN");
  };

  // Tải lịch sử đặt lịch
  const fetchBookings = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyBookings();

      setBookings(data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Không thể tải lịch sử đặt lịch. Vui lòng thử lại."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // Tên trạng thái
  const getStatus = (status) => {
    const statuses = {
      pending: {
        label: "Chờ xác nhận",
        className: "pending"
      },
      confirmed: {
        label: "Đã xác nhận",
        className: "confirmed"
      },
      inProgress: {
        label: "Đang thực hiện",
        className: "in-progress"
      },
      completed: {
        label: "Hoàn thành",
        className: "completed"
      },
      cancelled: {
        label: "Đã hủy",
        className: "cancelled"
      }
    };

    return statuses[status] || {
      label: "Không xác định",
      className: "unknown"
    };
  };

  // Chỉ cho hủy khi chờ xác nhận hoặc đã xác nhận
  const canCancel = (status) => {
    return ["pending", "confirmed"].includes(status);
  };

  // Hủy lịch
  const handleCancel = async (booking) => {
    const confirmed = window.confirm(
      "Bạn có chắc chắn muốn hủy lịch đặt này không?"
    );

    if (!confirmed) return;

    try {
      setCancellingId(booking._id);
      setError("");

      const result = await cancelBooking(booking._id);

      // Cập nhật trạng thái ngay trên giao diện
      setBookings((previousBookings) =>
        previousBookings.map((item) =>
          item._id === booking._id
            ? {
                ...item,
                status: result.booking?.status || "cancelled"
              }
            : item
        )
      );

      alert(result.message || "Hủy lịch thành công!");
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Không thể hủy lịch. Vui lòng thử lại."
      );
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div className="my-bookings-page">

      {/* HEADER */}
      <div className="my-bookings-header">
        <div>
          <span className="my-bookings-subtitle">
            QUẢN LÝ TÀI KHOẢN
          </span>

          <h1>Lịch sử đặt lịch</h1>

          <p>
            Theo dõi và quản lý các lịch chăm sóc xe của bạn.
          </p>
        </div>

        <button
          className="my-bookings-refresh"
          onClick={fetchBookings}
          disabled={loading}
        >
          <FaSyncAlt />
          Làm mới
        </button>
      </div>

      {/* SUMMARY */}
      <div className="my-bookings-summary">
        <div className="my-bookings-summary-card">
          <div className="summary-icon">
            <FaClipboardList />
          </div>

          <div>
            <span>Tổng lịch đặt</span>
            <strong>{bookings.length}</strong>
          </div>
        </div>

        <div className="my-bookings-summary-card">
          <div className="summary-icon pending-icon">
            <FaClock />
          </div>

          <div>
            <span>Chờ xác nhận</span>
            <strong>
              {bookings.filter((item) => item.status === "pending").length}
            </strong>
          </div>
        </div>

        <div className="my-bookings-summary-card">
          <div className="summary-icon completed-icon">
            <FaCalendarAlt />
          </div>

          <div>
            <span>Hoàn thành</span>
            <strong>
              {bookings.filter((item) => item.status === "completed").length}
            </strong>
          </div>
        </div>
      </div>

      {/* LOADING */}
      {loading && (
        <div className="my-bookings-message">
          <div className="my-bookings-spinner"></div>
          <p>Đang tải lịch sử đặt lịch...</p>
        </div>
      )}

      {/* ERROR */}
      {!loading && error && (
        <div className="my-bookings-error">
          <p>{error}</p>

          <button onClick={fetchBookings}>
            Thử lại
          </button>
        </div>
      )}

      {/* EMPTY */}
      {!loading && !error && bookings.length === 0 && (
        <div className="my-bookings-empty">
          <FaCalendarAlt />

          <h3>Bạn chưa có lịch đặt nào</h3>

          <p>
            Hãy chọn dịch vụ và đặt lịch chăm sóc xe ngay hôm nay.
          </p>
        </div>
      )}

      {/* BOOKING LIST */}
      {!loading && !error && bookings.length > 0 && (
        <div className="my-bookings-list">

          {bookings.map((booking) => {
            const status = getStatus(booking.status);

            const vehicleName = booking.vehicle
              ? [
                  booking.vehicle.brand,
                  booking.vehicle.model
                ].filter(Boolean).join(" ") ||
                booking.vehicle.name ||
                "Xe của khách hàng"
              : "Không có thông tin xe";

            const licensePlate =
              booking.vehicle?.licensePlate ||
              booking.vehicle?.plateNumber ||
              booking.vehicle?.license ||
              "";

            return (
              <div className="my-booking-card" key={booking._id}>

                {/* CARD HEADER */}
                <div className="my-booking-card-header">
                  <div>
                    <span className="booking-code-label">
                      MÃ LỊCH ĐẶT
                    </span>

                    <strong className="booking-code">
                      #{booking._id.slice(-8).toUpperCase()}
                    </strong>
                  </div>

                  <span className={`booking-status ${status.className}`}>
                    {status.label}
                  </span>
                </div>

                {/* CARD CONTENT */}
                <div className="my-booking-content">

                  <div className="my-booking-info">
                    <FaTools />

                    <div>
                      <span>Dịch vụ</span>
                      <strong>
                        {booking.service?.name || "Dịch vụ không tồn tại"}
                      </strong>
                    </div>
                  </div>

                  <div className="my-booking-info">
                    <FaCar />

                    <div>
                      <span>Phương tiện</span>
                      <strong>{vehicleName}</strong>

                      {licensePlate && (
                        <small>{licensePlate}</small>
                      )}
                    </div>
                  </div>

                  <div className="my-booking-info">
                    <FaCalendarAlt />

                    <div>
                      <span>Ngày đặt</span>
                      <strong>
                        {formatDate(booking.bookingDate)}
                      </strong>
                    </div>
                  </div>

                  <div className="my-booking-info">
                    <FaClock />

                    <div>
                      <span>Giờ đặt</span>
                      <strong>{booking.bookingTime || "--:--"}</strong>
                    </div>
                  </div>

                  <div className="my-booking-info">
                    <FaMoneyBillWave />

                    <div>
                      <span>Tổng tiền</span>
                      <strong className="booking-price">
                        {formatPrice(booking.totalPrice)}
                      </strong>
                    </div>
                  </div>

                </div>

                {/* NOTE */}
                {booking.note && (
                  <div className="my-booking-note">
                    <strong>Ghi chú:</strong> {booking.note}
                  </div>
                )}

                {/* FOOTER */}
                <div className="my-booking-footer">

                  <span>
                    Ngày tạo: {formatDate(booking.createdAt)}
                  </span>

                  {canCancel(booking.status) && (
                    <button
                      className="booking-cancel-btn"
                      onClick={() => handleCancel(booking)}
                      disabled={cancellingId === booking._id}
                    >
                      <FaTimesCircle />

                      {cancellingId === booking._id
                        ? "Đang hủy..."
                        : "Hủy lịch"}
                    </button>
                  )}

                </div>

              </div>
            );
          })}

        </div>
      )}

    </div>
  );
}

export default MyBookings;
