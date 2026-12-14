
import React, { useEffect, useState } from "react";
import {
    FaStar,
    FaUserCircle,
    FaCar,
    FaTools,
    FaSyncAlt
} from "react-icons/fa";

import { getAllReviews } from "../services/reviewService";
import "./PublicReviews.css";

function PublicReviews() {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const fetchReviews = async () => {
        try {
            setLoading(true);
            setError("");

            const data = await getAllReviews();
            setReviews(data.reviews || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể tải danh sách đánh giá."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    const renderStars = (rating) => (
        <div className="public-review-stars">
            {[1, 2, 3, 4, 5].map((star) => (
                <FaStar
                    key={star}
                    className={
                        star <= rating ? "star-active" : "star-inactive"
                    }
                />
            ))}
        </div>
    );

    const formatDate = (date) => {
        if (!date) return "";
        return new Date(date).toLocaleDateString("vi-VN");
    };

    return (
        <div className="public-reviews-page">
            <div className="public-reviews-header">
                <h1>Đánh giá từ khách hàng</h1>
                <p>
                    Cảm nhận và trải nghiệm của khách hàng khi sử dụng
                    dịch vụ chăm sóc xe tại Auto Care.
                </p>
            </div>

            <div className="public-reviews-summary">
                <h2>{reviews.length}</h2>
                <span>Đánh giá từ khách hàng</span>
            </div>

            <div className="public-reviews-toolbar">
                <h2>Khách hàng nói gì về chúng tôi?</h2>

                <button onClick={fetchReviews} disabled={loading}>
                    <FaSyncAlt /> Làm mới
                </button>
            </div>

            {loading ? (
                <div className="public-reviews-message">
                    Đang tải đánh giá...
                </div>
            ) : error ? (
                <div className="public-reviews-message error">
                    {error}
                </div>
            ) : reviews.length === 0 ? (
                <div className="public-reviews-message">
                    Chưa có đánh giá nào.
                </div>
            ) : (
                <div className="public-reviews-list">
                    {reviews.map((review) => (
                        <div className="public-review-card" key={review._id}>
                            <div className="public-review-top">
                                <div className="public-review-user">
                                    <FaUserCircle />

                                    <div>
                                        <h3>
                                            {review.user?.name || "Khách hàng"}
                                        </h3>
                                        <span>
                                            {formatDate(review.createdAt)}
                                        </span>
                                    </div>
                                </div>

                                {renderStars(review.rating)}
                            </div>

                            <p className="public-review-comment">
                                {review.comment}
                            </p>

                            <div className="public-review-service">
                                <span>
                                    <FaTools />
                                    {review.booking?.service?.name ||
                                        "Dịch vụ Auto Care"}
                                </span>

                                <span>
                                    <FaCar />
                                    {review.booking?.vehicle
                                        ? `${review.booking.vehicle.brand || ""} ${review.booking.vehicle.model || ""} - ${review.booking.vehicle.licensePlate || ""}`
                                        : "Xe khách hàng"}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default PublicReviews;
