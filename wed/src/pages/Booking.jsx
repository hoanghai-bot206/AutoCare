
import React, { useEffect, useState } from "react";

import { getServices } from "../services/serviceService";
import { getMyVehicles } from "../services/vehicleService";
import { createBooking } from "../services/bookingService";

import "./Booking.css";

function getToday() {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, "0");
  const day = String(today.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function Booking() {
  const [services, setServices] = useState([]);
  const [vehicles, setVehicles] = useState([]);

  const [formData, setFormData] = useState({
    vehicle: "",
    service: "",
    bookingDate: "",
    bookingTime: "",
    note: "",
  });

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError("");

        const [serviceResponse, vehicleResponse] = await Promise.all([
          getServices(),
          getMyVehicles(),
        ]);

        const serviceList = Array.isArray(serviceResponse)
          ? serviceResponse
          : serviceResponse.services || [];

        const vehicleList = Array.isArray(vehicleResponse)
          ? vehicleResponse
          : vehicleResponse.vehicles || [];

        setServices(serviceList);
        setVehicles(vehicleList);
      } catch (err) {
        setError(
          err.response?.data?.message ||
            "Không thể tải danh sách dịch vụ hoặc xe. Vui lòng thử lại."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setError("");
    setSuccess("");
  };

  const selectedService = services.find(
    (service) => service._id === formData.service
  );

  const handleSubmit = async (event) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (
      !formData.vehicle ||
      !formData.service ||
      !formData.bookingDate ||
      !formData.bookingTime
    ) {
      setError("Vui lòng điền đầy đủ các thông tin bắt buộc.");
      return;
    }

    if (formData.bookingDate < getToday()) {
      setError("Ngày đặt lịch không được ở trong quá khứ.");
      return;
    }

    try {
      setSubmitting(true);

      const result = await createBooking(formData);

      setSuccess(result.message || "Đặt lịch thành công!");

      setFormData({
        vehicle: "",
        service: "",
        bookingDate: "",
        bookingTime: "",
        note: "",
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Đặt lịch thất bại. Vui lòng kiểm tra lại thông tin."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="booking-loading">
        Đang tải thông tin đặt lịch...
      </div>
    );
  }

  return (
    <div className="booking-page">
      <div className="booking-container">
        <div className="booking-heading">
          <span className="booking-subtitle">AUTO CARE SERVICE</span>
          <h1>Đặt lịch dịch vụ</h1>
          <p>
            Chọn xe, dịch vụ và thời gian phù hợp để đặt lịch chăm sóc xe.
          </p>
        </div>

        <div className="booking-content">
          <form className="booking-form" onSubmit={handleSubmit}>
            <h2>Thông tin đặt lịch</h2>

            {error && (
              <div className="booking-alert booking-alert-error">
                {error}
              </div>
            )}

            {success && (
              <div className="booking-alert booking-alert-success">
                {success}
              </div>
            )}

            <div className="booking-field">
              <label htmlFor="vehicle">Chọn xe của bạn *</label>
              <select
                id="vehicle"
                name="vehicle"
                value={formData.vehicle}
                onChange={handleChange}
                required
              >
                <option value="">-- Chọn xe --</option>
                {vehicles.map((vehicle) => (
                  <option key={vehicle._id} value={vehicle._id}>
                    {vehicle.brand} {vehicle.model} -{" "}
                    {vehicle.licensePlate}
                  </option>
                ))}
              </select>

              {vehicles.length === 0 && (
                <small>
                  Bạn chưa có xe. Hãy thêm xe vào tài khoản trước khi đặt lịch.
                </small>
              )}
            </div>

            <div className="booking-field">
              <label htmlFor="service">Chọn dịch vụ *</label>
              <select
                id="service"
                name="service"
                value={formData.service}
                onChange={handleChange}
                required
              >
                <option value="">-- Chọn dịch vụ --</option>
                {services.map((service) => (
                  <option key={service._id} value={service._id}>
                    {service.name}
                  </option>
                ))}
              </select>

              {services.length === 0 && (
                <small>Hiện chưa có dịch vụ nào khả dụng.</small>
              )}
            </div>

            <div className="booking-row">
              <div className="booking-field">
                <label htmlFor="bookingDate">Ngày đặt lịch *</label>
                <input
                  type="date"
                  id="bookingDate"
                  name="bookingDate"
                  min={getToday()}
                  value={formData.bookingDate}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="booking-field">
                <label htmlFor="bookingTime">Giờ đặt lịch *</label>
                <input
                  type="time"
                  id="bookingTime"
                  name="bookingTime"
                  value={formData.bookingTime}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="booking-field">
              <label htmlFor="note">Ghi chú</label>
              <textarea
                id="note"
                name="note"
                rows="4"
                placeholder="Nhập yêu cầu hoặc tình trạng xe (nếu có)..."
                value={formData.note}
                onChange={handleChange}
              />
            </div>

            <button
              type="submit"
              className="booking-submit"
              disabled={
                submitting ||
                vehicles.length === 0 ||
                services.length === 0
              }
            >
              {submitting ? "Đang xử lý..." : "Xác nhận đặt lịch"}
            </button>
          </form>

          <aside className="booking-summary">
            <h2>Thông tin dịch vụ</h2>

            {selectedService ? (
              <>
                <div className="booking-summary-name">
                  {selectedService.name}
                </div>

                <div className="booking-summary-item">
                  <span>Giá dịch vụ</span>
                  <strong>
                    {Number(selectedService.price || 0).toLocaleString(
                      "vi-VN"
                    )}{" "}
                    đ
                  </strong>
                </div>

                <div className="booking-summary-item">
                  <span>Thời lượng dự kiến</span>
                  <strong>
                    {selectedService.duration || 0} phút
                  </strong>
                </div>

                {selectedService.description && (
                  <p className="booking-description">
                    {selectedService.description}
                  </p>
                )}
              </>
            ) : (
              <p className="booking-summary-empty">
                Vui lòng chọn dịch vụ để xem thông tin và giá.
              </p>
            )}

            <div className="booking-summary-note">
              <strong>Lưu ý</strong>
              <p>
                Lịch đặt sẽ được gửi đến hệ thống để xác nhận. Bạn có thể
                theo dõi trạng thái trong mục Lịch sử đặt lịch.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default Booking;
