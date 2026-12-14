
import React from "react";
import {
    FaCar,
    FaTools,
    FaShieldAlt,
    FaUsers,
    FaAward,
    FaCheckCircle,
    FaClock,
    FaCalendarAlt
} from "react-icons/fa";
import { Link } from "react-router-dom";
import "./About.css";
import about1 from "../assets/images/about/about1.png";
function About() {
    const services = [
        {
            icon: <FaCar />,
            title: "Chăm sóc xe chuyên nghiệp",
            description: "Vệ sinh, chăm sóc và làm đẹp ô tô toàn diện."
        },
        {
            icon: <FaTools />,
            title: "Bảo dưỡng và sửa chữa",
            description: "Kiểm tra, bảo dưỡng và sửa chữa xe đúng kỹ thuật."
        },
        {
            icon: <FaShieldAlt />,
            title: "Chất lượng đảm bảo",
            description: "Quy trình làm việc rõ ràng, chú trọng chất lượng."
        },
        {
            icon: <FaUsers />,
            title: "Đội ngũ tận tâm",
            description: "Đội ngũ kỹ thuật viên luôn sẵn sàng hỗ trợ khách hàng."
        }
    ];

    const reasons = [
        "Đội ngũ kỹ thuật viên có chuyên môn",
        "Trang thiết bị chăm sóc xe hiện đại",
        "Quy trình dịch vụ rõ ràng",
        "Chi phí minh bạch",
        "Tư vấn tận tình trước và sau dịch vụ",
        "Hỗ trợ đặt lịch trực tuyến tiện lợi"
    ];

    return (
        <div className="about-page">

            {/* HERO */}
            <section className="about-hero">
                <div className="about-hero-overlay">
                    <div className="about-container">
                        <span className="about-label">
                            CHÀO MỪNG ĐẾN VỚI AUTO CARE
                        </span>

                        <h1>
                            Chăm sóc xe của bạn
                            <br />
                            <span>Chăm chút từng hành trình</span>
                        </h1>

                        <p>
                            Auto Care mang đến giải pháp chăm sóc,
                            bảo dưỡng và làm đẹp ô tô chuyên nghiệp,
                            giúp chiếc xe của bạn luôn trong trạng thái tốt nhất.
                        </p>

                        <Link to="/services" className="about-button">
                            Khám phá dịch vụ
                        </Link>
                    </div>
                </div>
            </section>

            {/* GIỚI THIỆU */}
            <section className="about-introduction">
                <div className="about-container about-intro-grid">
                    <div className="about-intro-image">
                        <img src={about1} alt="1" />

                        <div className="about-experience">
                            <FaAward />
                            <div>
                                <strong>AUTO CARE</strong>
                                <span>Chăm sóc xe chuyên nghiệp</span>
                            </div>
                        </div>
                    </div>

                    <div className="about-intro-content">
                        <span className="about-subtitle">
                            VỀ CHÚNG TÔI
                        </span>

                        <h2>
                            Đồng hành cùng bạn
                            trên mọi hành trình
                        </h2>

                        <p>
                            Auto Care là website giới thiệu và hỗ trợ
                            khách hàng tiếp cận các dịch vụ chăm sóc,
                            bảo dưỡng và sửa chữa ô tô.
                        </p>

                        <p>
                            Chúng tôi hướng đến việc mang lại trải nghiệm
                            thuận tiện thông qua hệ thống đặt lịch trực tuyến,
                            quản lý thông tin xe, theo dõi lịch sử dịch vụ
                            và đánh giá chất lượng sau khi sử dụng.
                        </p>

                        <div className="about-check-list">
                            <div>
                                <FaCheckCircle />
                                Dịch vụ đa dạng
                            </div>
                            <div>
                                <FaCheckCircle />
                                Đặt lịch trực tuyến
                            </div>
                            <div>
                                <FaCheckCircle />
                                Quản lý thông tin xe
                            </div>
                            <div>
                                <FaCheckCircle />
                                Hỗ trợ khách hàng
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* SỨ MỆNH */}
            <section className="about-mission">
                <div className="about-container about-mission-grid">
                    <div>
                        <span className="about-subtitle">
                            SỨ MỆNH CỦA CHÚNG TÔI
                        </span>

                        <h2>
                            Mang đến trải nghiệm
                            chăm sóc xe tốt hơn
                        </h2>

                        <p>
                            Chúng tôi mong muốn giúp khách hàng tiết kiệm
                            thời gian, chủ động quản lý lịch bảo dưỡng
                            và lựa chọn dịch vụ phù hợp với chiếc xe của mình.
                        </p>
                    </div>

                    <div className="about-mission-image">
                        <img
                            src="https://c.pxhere.com/images/c4/e3/5561a539164be9ca6025749f089d-1701130.jpg!d"
                            alt="Kỹ thuật viên chăm sóc ô tô"
                        />
                    </div>
                </div>
            </section>

            {/* DỊCH VỤ */}
            <section className="about-services">
                <div className="about-container">
                    <div className="about-section-heading">
                        <span className="about-subtitle">
                            GIÁ TRỊ CỦA AUTO CARE
                        </span>

                        <h2>Chúng tôi mang đến điều gì?</h2>

                        <p>
                            Những giá trị hướng đến trong quá trình
                            phục vụ và chăm sóc khách hàng.
                        </p>
                    </div>

                    <div className="about-service-grid">
                        {services.map((service, index) => (
                            <div className="about-service-card" key={index}>
                                <div className="about-service-icon">
                                    {service.icon}
                                </div>

                                <h3>{service.title}</h3>

                                <p>{service.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* LÝ DO CHỌN */}
            <section className="about-reasons">
                <div className="about-container about-reasons-grid">
                    <div className="about-reasons-image">
                        <img
                            src="https://images.unsplash.com/photo-1607860108855-64acf2078ed9?auto=format&fit=crop&w=1000&q=80"
                            alt="Chăm sóc và bảo dưỡng xe"
                        />
                    </div>

                    <div className="about-reasons-content">
                        <span className="about-subtitle">
                            LỰA CHỌN AUTO CARE
                        </span>

                        <h2>Tại sao nên chọn chúng tôi?</h2>

                        <p>
                            Auto Care không ngừng hoàn thiện trải nghiệm
                            sử dụng dịch vụ và hỗ trợ khách hàng.
                        </p>

                        <div className="about-reasons-list">
                            {reasons.map((reason, index) => (
                                <div key={index}>
                                    <FaCheckCircle />
                                    <span>{reason}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* CTA */}
            <section className="about-cta">
                <div className="about-container">
                    <FaClock className="about-cta-icon" />

                    <h2>Sẵn sàng chăm sóc chiếc xe của bạn?</h2>

                    <p>
                        Hãy lựa chọn dịch vụ phù hợp và đặt lịch
                        trực tuyến ngay hôm nay.
                    </p>

                    <Link to="/customer/booking" className="about-button">
                        <FaCalendarAlt />
                        Đặt lịch ngay
                    </Link>
                </div>
            </section>

        </div>
    );
}

export default About;
