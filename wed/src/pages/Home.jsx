
import React, { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";

import {
  FaArrowRight,
  FaTools,
  FaCar,
  FaShieldAlt,
  FaCalendarCheck,
  FaCheckCircle,
  FaSignInAlt,
  FaUserPlus,
  FaUser
} from "react-icons/fa";

import "./Home.css";
import AnhTrungTam from "../assets/images/icons/AnhTrungTam.png";
function Home() {
  const location = useLocation();

  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user") || "null");
    } catch {
      return null;
    }
  });

  // Cập nhật trạng thái tài khoản khi quay lại Home
  useEffect(() => {
    const updateUser = () => {
      try {
        const token = localStorage.getItem("token");
        const currentUser = JSON.parse(
          localStorage.getItem("user") || "null"
        );

        setUser(token && currentUser ? currentUser : null);
      } catch {
        setUser(null);
      }
    };

    updateUser();
    window.addEventListener("storage", updateUser);

    return () => {
      window.removeEventListener("storage", updateUser);
    };
  }, [location]);

  // Xác định trang tài khoản theo vai trò
  const dashboardPath =
    user?.role === "admin"
      ? "/admin/dashboard"
      : user?.role === "customer"
        ? "/customer/dashboard"
        : "/login";

  const services = [
    {
      icon: <FaTools />,
      title: "Bảo dưỡng ô tô",
      description:
        "Kiểm tra và bảo dưỡng xe định kỳ, đảm bảo xe luôn vận hành ổn định."
    },
    {
      icon: <FaCar />,
      title: "Sửa chữa ô tô",
      description:
        "Kiểm tra và khắc phục các sự cố kỹ thuật trên xe."
    },
    {
      icon: <FaShieldAlt />,
      title: "Chăm sóc xe",
      description:
        "Vệ sinh, chăm sóc nội thất và ngoại thất chuyên nghiệp."
    }
  ];

  return (
    <main className="home">

      {/* HERO BANNER */}
      <section className="hero">
        <div className="hero-container">

          <div className="hero-content">
            <span className="hero-label">
              AUTO CARE - CHĂM SÓC XE CHUYÊN NGHIỆP
            </span>

            <h1>
              Chăm sóc xe của bạn
              <span> Tận tâm từng chi tiết</span>
            </h1>

            <p>
              Cung cấp dịch vụ bảo dưỡng, sửa chữa và chăm sóc ô tô
              với đội ngũ kỹ thuật viên chuyên nghiệp.
            </p>

            <div className="hero-buttons">

              <Link to="/customer/booking" className="hero-btn-primary">
                Đặt lịch ngay <FaArrowRight />
              </Link>

              <Link to="/services" className="hero-btn-secondary">
                Khám phá dịch vụ
              </Link>

            </div>

            {/* LOGIN / REGISTER / ACCOUNT */}
            <div className="home-auth-buttons">

              {user ? (
                <Link
                  to={dashboardPath}
                  className="home-login-btn"
                >
                  <FaUser />
                  Tài khoản đã đăng nhập
                </Link>
              ) : (
                <>
                  <Link to="/login" className="home-login-btn">
                    <FaSignInAlt /> Đăng nhập
                  </Link>

                  <Link to="/register" className="home-register-btn">
                    <FaUserPlus /> Đăng ký
                  </Link>
                </>
              )}

            </div>

            <div className="hero-features">
              <span>
                <FaCheckCircle /> Kỹ thuật chuyên nghiệp
              </span>

              <span>
                <FaCheckCircle /> Dịch vụ tận tâm
              </span>
            </div>
          </div>

          <div className="hero-image">
          <img
            src={AnhTrungTam}
            alt="Xe ô tô tại trung tâm Auto Care"
          />
          </div>

        </div>
      </section>

      {/* INTRODUCTION */}
      <section className="home-intro">

        <div className="home-section-heading">
          <span>CHÚNG TÔI CUNG CẤP</span>
          <h2>Dịch vụ chăm sóc ô tô</h2>
          <p>
            Giải pháp toàn diện giúp chiếc xe của bạn luôn bền đẹp.
          </p>
        </div>

        <div className="service-list">
          {services.map((service, index) => (
            <div className="service-card" key={index}>
              <div className="service-icon">
                {service.icon}
              </div>

              <h3>{service.title}</h3>
              <p>{service.description}</p>

              <Link to="/services">
                Xem chi tiết <FaArrowRight />
              </Link>
            </div>
          ))}
        </div>

      </section>

      {/* BOOKING BANNER */}
      <section className="home-booking">

        <div>
          <span>ĐẶT LỊCH DỄ DÀNG</span>
          <h2>Chăm sóc xe ngay hôm nay!</h2>
          <p>
            Chủ động lựa chọn dịch vụ và thời gian phù hợp với bạn.
          </p>
        </div>

        <Link to="/customer/booking">
          <FaCalendarCheck /> Đặt lịch ngay
        </Link>

      </section>

    </main>
  );
}

export default Home;
