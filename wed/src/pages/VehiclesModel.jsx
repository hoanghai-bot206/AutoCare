
import React from "react";
import {
    FaCar,
    FaBolt,
    FaTruck,
    FaCarSide,
    FaTools,
    FaCalendarAlt
} from "react-icons/fa";
import { Link } from "react-router-dom";
import "./VehiclesModel.css";

function VehiclesModel() {
    const vehicleTypes = [
        {
            name: "Xe điện",
            description: "Chăm sóc và bảo dưỡng các dòng xe điện hiện đại.",
            image: "https://images.unsplash.com/photo-1593941707882-a5bba14938c7?auto=format&fit=crop&w=800&q=80",
            brands: "VinFast, Tesla, BYD"
        },
        {
            name: "Xe Sedan",
            description: "Dịch vụ chăm sóc dành cho các dòng xe sedan.",
            image: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=800&q=80",
            brands: "Toyota, Honda, Mazda"
        },
        {
            name: "Xe SUV",
            description: "Bảo dưỡng và chăm sóc các dòng xe SUV.",
            image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=800&q=80",
            brands: "Ford, Hyundai, Kia"
        },
        {
            name: "Xe bán tải",
            description: "Chăm sóc, vệ sinh và bảo dưỡng xe bán tải.",
            image: "https://images.unsplash.com/photo-1551830820-330a71b99659?auto=format&fit=crop&w=800&q=80",
            brands: "Ford, Mitsubishi, Toyota"
        }
    ];

    const brands = [
        "VinFast",
        "Toyota",
        "Honda",
        "Ford",
        "Hyundai",
        "Kia",
        "Mazda",
        "Mitsubishi"
    ];

    return (
        <div className="vehicles-model-page">

            {/* BANNER */}
            <section className="vehicles-model-hero">
                <div className="vehicles-model-container">
                    <span>WELCOME TO AUTO CARE</span>

                    <h1>
                        CÁC DÒNG XE
                        <br />
                        <strong>ĐƯỢC AUTO CARE HỖ TRỢ</strong>
                    </h1>

                    <p>
                        Khám phá các dòng xe và lựa chọn dịch vụ
                        chăm sóc, bảo dưỡng phù hợp với chiếc xe của bạn.
                    </p>

                    <Link to="/services" className="vehicles-model-btn">
                        Khám phá dịch vụ
                    </Link>
                </div>
            </section>

            {/* GIỚI THIỆU */}
            <section className="vehicles-model-intro">
                <div className="vehicles-model-container">
                    <span className="vehicles-model-subtitle">
                        AUTO CARE
                    </span>

                    <h2>Chăm sóc mọi hành trình</h2>

                    <p>
                        Auto Care hướng đến việc hỗ trợ chăm sóc và
                        bảo dưỡng nhiều dòng xe khác nhau, từ xe điện
                        đến xe động cơ xăng và các dòng xe đa dụng.
                    </p>
                </div>
            </section>

            {/* DANH SÁCH DÒNG XE */}
            <section className="vehicles-model-list">
                <div className="vehicles-model-container">

                    <div className="vehicles-model-heading">
                        <span className="vehicles-model-subtitle">
                            DANH MỤC PHƯƠNG TIỆN
                        </span>

                        <h2>Các dòng xe phổ biến</h2>

                        <p>
                            Lựa chọn loại xe để tìm hiểu thêm.
                        </p>
                    </div>

                    <div className="vehicles-model-grid">
                        {vehicleTypes.map((vehicle, index) => (
                            <div className="vehicles-model-card" key={index}>
                                <div className="vehicles-model-image">
                                    <img
                                        src={vehicle.image}
                                        alt={vehicle.name}
                                    />
                                </div>

                                <div className="vehicles-model-content">
                                    <h3>{vehicle.name}</h3>

                                    <p>{vehicle.description}</p>

                                    <div className="vehicles-model-brands">
                                        {vehicle.brands}
                                    </div>

                                    <Link to="/services">
                                        Xem dịch vụ →
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* THƯƠNG HIỆU */}
            <section className="vehicles-model-brands-section">
                <div className="vehicles-model-container">
                    <div className="vehicles-model-heading">
                        <span className="vehicles-model-subtitle">
                            THƯƠNG HIỆU
                        </span>

                        <h2>Các thương hiệu xe phổ biến</h2>
                    </div>

                    <div className="vehicles-model-brand-grid">
                        {brands.map((brand, index) => (
                            <div className="vehicles-model-brand" key={index}>
                                <FaCar />
                                <span>{brand}</span>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* DỊCH VỤ */}
            <section className="vehicles-model-services">
                <div className="vehicles-model-container">
                    <div className="vehicles-model-heading">
                        <span className="vehicles-model-subtitle">
                            DỊCH VỤ AUTO CARE
                        </span>

                        <h2>Chăm sóc xe toàn diện</h2>
                    </div>

                    <div className="vehicles-model-service-grid">
                        <div>
                            <FaBolt />
                            <h3>Kiểm tra xe</h3>
                            <p>Kiểm tra tình trạng và các hạng mục cần bảo dưỡng.</p>
                        </div>

                        <div>
                            <FaTools />
                            <h3>Bảo dưỡng</h3>
                            <p>Hỗ trợ bảo dưỡng định kỳ và chăm sóc phương tiện.</p>
                        </div>

                        <div>
                            <FaCarSide />
                            <h3>Vệ sinh xe</h3>
                            <p>Chăm sóc nội thất và ngoại thất ô tô.</p>
                        </div>

                        <div>
                            <FaTruck />
                            <h3>Chăm sóc đa dòng xe</h3>
                            <p>Hỗ trợ nhiều loại phương tiện khác nhau.</p>
                        </div>
                    </div>
                </div>
            </section>

            {/* ĐẶT LỊCH */}
            <section className="vehicles-model-cta">
                <div className="vehicles-model-container">
                    <h2>Chiếc xe của bạn cần được chăm sóc?</h2>

                    <p>
                        Hãy lựa chọn dịch vụ phù hợp và đặt lịch
                        với Auto Care ngay hôm nay.
                    </p>

                    <Link to="/customer/booking">
                        <FaCalendarAlt />
                        Đặt lịch ngay
                    </Link>
                </div>
            </section>

        </div>
    );
}

export default VehiclesModel;
