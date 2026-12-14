
import React from "react";
import { Link } from "react-router-dom";

import {
  FaMapMarkerAlt,
  FaPhoneAlt,
  FaEnvelope,
  FaClock,
  FaFacebook,
  FaYoutube
} from "react-icons/fa";

import "./Footer.css";

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">

        {/* GIỚI THIỆU */}
        <div className="footer-column footer-about">
          <h2>AUTO CARE</h2>
          <p>
            Dịch vụ chăm sóc, bảo dưỡng và sửa chữa ô tô chuyên nghiệp.
            Chúng tôi luôn đặt chất lượng và sự hài lòng của khách hàng
            lên hàng đầu.
          </p>
        </div>

        {/* LIÊN KẾT NHANH */}
        <div className="footer-column">
          <h3>Liên kết nhanh</h3>
          <Link to="/">Trang chủ</Link>
          <Link to="/services">Dịch vụ</Link>
          <Link to="/customer/booking">Đặt lịch</Link>
          <Link to="/customer/vehicles">Quản lý xe</Link>
        </div>

        {/* DỊCH VỤ */}
        <div className="footer-column">
          <h3>Dịch vụ</h3>
          <Link to="/services">Bảo dưỡng ô tô</Link>
          <Link to="/services">Sửa chữa ô tô</Link>
          <Link to="/services">Chăm sóc xe</Link>
          <Link to="/services">Kiểm tra xe</Link>
        </div>

        {/* TÀI KHOẢN */}
        <div className="footer-column footer-account">
          <h3>Tài khoản</h3>
          <Link to="/login">Đăng nhập</Link>
          <Link to="/register">Đăng ký tài khoản</Link>
        </div>

        {/* LIÊN HỆ */}
        <div className="footer-column footer-contact">
          <h3>Thông tin liên hệ</h3>

          <p>
            <FaMapMarkerAlt />
            Cam Ranh, Khánh Hòa
          </p>

          <p>
            <FaPhoneAlt />
            0822.720.180
          </p>

          <p>
            <FaEnvelope />
            Hain05012006@gmail.com
          </p>

          <p>
            <FaClock />
            07:00 - 21:00
          </p>

          <div className="footer-social">
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
            >
              <FaFacebook />
            </a>

            <a
              href="https://youtube.com"
              target="_blank"
              rel="noreferrer"
            >
              <FaYoutube />
            </a>
          </div>
        </div>

      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} AUTO CARE. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default Footer;
