
import React from "react";
import {
  FaPhoneAlt,
  FaClock,
  FaMapMarkerAlt
} from "react-icons/fa";

import "./Header.css";
import logo from "../assets/images/icons/logo.png";

function Header() {
  return (
    <header className="header">
      <div className="header-container">

        <div className="header-logo">
          <img
            src={logo}
            alt="Auto Care Logo"
            className="logo-image"
          />
        </div>

        <div className="header-info">

          <div className="header-info-item">
            <FaPhoneAlt className="header-info-icon" />
            <div>
              <span>Hotline hỗ trợ</span>
              <strong>0822.720.180</strong>
            </div>
          </div>

          <div className="header-info-item">
            <FaClock className="header-info-icon" />
            <div>
              <span>Giờ hoạt động</span>
              <strong>07:00 - 21:00</strong>
            </div>
          </div>

          <div className="header-info-item">
            <FaMapMarkerAlt className="header-info-icon" />
            <div>
              <span>Địa chỉ</span>
              <strong>Cam Ranh, Khánh Hòa</strong>
            </div>
          </div>

        </div>

      </div>
    </header>
  );
}

export default Header;
