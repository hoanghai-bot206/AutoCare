
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getServices } from "../services/serviceService";
import { API_ORIGIN } from "../services/api";
import "./Services.css";

const categories = [
    { value: "all", label: "Tất cả dịch vụ" },
    { value: "wash", label: "Rửa xe" },
    { value: "interior", label: "Vệ sinh nội thất" },
    { value: "polishing", label: "Đánh bóng xe" },
    { value: "ceramic", label: "Phủ Ceramic" },
    { value: "maintenance", label: "Bảo dưỡng" }
];

function formatPrice(price) {
    return Number(price || 0).toLocaleString("vi-VN") + " đ";
}

function Services() {
    const [services, setServices] = useState([]);
    const [selectedCategory, setSelectedCategory] = useState("all");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // Lấy danh sách dịch vụ từ Backend
    useEffect(() => {
        const fetchServices = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getServices();

                setServices(
                    Array.isArray(data)
                        ? data
                        : data.services || []
                );
            } catch (err) {
                setError(
                    err.response?.data?.message ||
                    "Không thể tải danh sách dịch vụ. Vui lòng thử lại."
                );
            } finally {
                setLoading(false);
            }
        };

        fetchServices();
    }, []);

    // Lọc dịch vụ theo danh mục
    const filteredServices = selectedCategory === "all"
        ? services
        : services.filter(
            (service) => service.category === selectedCategory
        );

    return (
        <div className="services-page">

            {/* BANNER */}
            <section className="services-banner">
                <div className="services-banner-content">
                    <span className="services-eyebrow">
                        AUTO CARE CENTER
                    </span>

                    <h1>
                        Dịch vụ chăm sóc
                        <span> xe chuyên nghiệp</span>
                    </h1>

                    <p>
                        Chăm sóc và bảo dưỡng xe của bạn với đội ngũ
                        kỹ thuật viên chuyên nghiệp, tận tâm.
                    </p>

                    <a href="#service-list" className="services-banner-btn">
                        Khám phá dịch vụ
                    </a>
                </div>
            </section>

            {/* GIỚI THIỆU */}
            <section className="services-intro">
                <span className="services-subtitle">
                    DỊCH VỤ CỦA CHÚNG TÔI
                </span>

                <h2>
                    Chăm sóc xe toàn diện
                </h2>

                <p>
                    Auto Care cung cấp nhiều giải pháp chăm sóc,
                    làm đẹp và bảo dưỡng xe giúp phương tiện luôn
                    hoạt động trong tình trạng tốt nhất.
                </p>
            </section>

            {/* DANH MỤC */}
            <section
                className="services-content"
                id="service-list"
            >
                <div className="services-category-list">
                    {categories.map((category) => (
                        <button
                            key={category.value}
                            className={
                                selectedCategory === category.value
                                    ? "category-btn active"
                                    : "category-btn"
                            }
                            onClick={() =>
                                setSelectedCategory(category.value)
                            }
                        >
                            {category.label}
                        </button>
                    ))}
                </div>

                {/* LOADING */}
                {loading && (
                    <div className="services-message">
                        <div className="services-loader"></div>
                        <p>Đang tải danh sách dịch vụ...</p>
                    </div>
                )}

                {/* ERROR */}
                {!loading && error && (
                    <div className="services-error">
                        <p>{error}</p>

                        <button
                            onClick={() => window.location.reload()}
                        >
                            Thử lại
                        </button>
                    </div>
                )}

                {/* EMPTY */}
                {!loading && !error && filteredServices.length === 0 && (
                    <div className="services-empty">
                        <div className="services-empty-icon">🚗</div>

                        <h3>Chưa có dịch vụ</h3>

                        <p>
                            Hiện tại chưa có dịch vụ trong danh mục này.
                        </p>
                    </div>
                )}

                {/* SERVICE LIST */}
                {!loading && !error && filteredServices.length > 0 && (
                    <div className="services-grid">
                        {filteredServices.map((service) => (
                            <div
                                className="service-card"
                                key={service._id}
                            >
                                <div className="service-image">
                                    {service.image ? (
                                        <img
                                            src={
                                                service.image.startsWith("http")
                                                     ? service.image
                                                    : `${API_ORIGIN}${service.image.startsWith("/") ? "" : "/"}${service.image}`
                                                }
                                            alt={service.name}
                                            onError={(e) => {
                                                e.currentTarget.style.display = "none";
                                                e.currentTarget.parentElement.classList.add(
                                                    "service-image-fallback"
                                                );
                                            }}
                                        />
                                    ) : (
                                        <div className="service-image-placeholder">
                                            🚘
                                        </div>
                                    )}

                                    <span className="service-category">
                                        {categories.find(
                                            (item) =>
                                                item.value === service.category
                                        )?.label || "Dịch vụ"}
                                    </span>
                                </div>

                                <div className="service-card-body">
                                    <h3>{service.name}</h3>

                                    <p className="service-description">
                                        {service.description}
                                    </p>

                                    <div className="service-details">
                                        <div>
                                            <span>Giá dịch vụ</span>
                                            <strong className="service-price">
                                                {formatPrice(service.price)}
                                            </strong>
                                        </div>

                                        <div>
                                            <span>Thời gian</span>
                                            <strong>
                                                {service.duration} phút
                                            </strong>
                                        </div>
                                    </div>

                                    <Link
                                        to="/customer/booking"
                                        className="service-booking-btn"
                                    >
                                        Đặt lịch ngay
                                        <span>→</span>
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </section>

            {/* CAM KẾT */}
            <section className="services-benefits">
                <div className="services-benefit">
                    <span>🛠️</span>
                    <h3>Kỹ thuật chuyên nghiệp</h3>
                    <p>Đội ngũ kỹ thuật viên có kinh nghiệm.</p>
                </div>

                <div className="services-benefit">
                    <span>⭐</span>
                    <h3>Chất lượng hàng đầu</h3>
                    <p>Quy trình chăm sóc xe cẩn thận.</p>
                </div>

                <div className="services-benefit">
                    <span>💰</span>
                    <h3>Giá cả minh bạch</h3>
                    <p>Chi phí dịch vụ được công khai rõ ràng.</p>
                </div>
            </section>

        </div>
    );
}

export default Services;
