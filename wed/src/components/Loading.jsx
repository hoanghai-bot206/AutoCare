
import React from "react";
import { FaCarSide } from "react-icons/fa";
import "./Loading.css";

function Loading({ message = "Đang tải dữ liệu..." }) {
  return (
    <div className="loading-container">
      <div className="loading-content">
        <div className="loading-icon">
          <FaCarSide />
        </div>

        <div className="loading-spinner"></div>

        <h3>AUTO CARE</h3>
        <p>{message}</p>
      </div>
    </div>
  );
}

export default Loading;
