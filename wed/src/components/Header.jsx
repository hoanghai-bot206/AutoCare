
import React from "react";
import {
  FaPhoneAlt,
  FaClock,
  FaMapMarkerAlt,
  FaDownload
} from "react-icons/fa";

import "./Header.css";
import logo from "../assets/images/icons/logo.png";

const APK_DOWNLOAD_URL =
  "https://expo.dev/accounts/hoanghai0501/projects/autocare/builds/13f2b1b5-19c0-4440-9de9-0eda43ffbc18";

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

          {/* Tải ứng dụng APK */}
          <a
            href={APK_DOWNLOAD_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="header-download-app"
          >
            <FaDownload className="download-icon" />

            <div>
              <span>Tải ứng dụng</span>
              <strong>Auto Care APK</strong>
            </div>
          </a>

        </div>
      </div>
    </header>
  );
}

export default Header;
