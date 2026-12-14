
import React, { useEffect, useMemo, useState } from "react";
import {
    FaStar,
    FaSearch,
    FaSyncAlt,
    FaEye,
    FaTrash,
    FaTimes,
    FaUser,
    FaCar,
    FaTools,
    FaCalendarAlt,
    FaCommentAlt,
    FaUsers
} from "react-icons/fa";

import api from "../../services/api";
import "./ManageReviews.css";

const ManageReviews = () => {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const [search, setSearch] = useState("");
    const [ratingFilter, setRatingFilter] = useState("all");

    const [selectedReview, setSelectedReview] = useState(null);
    const [showModal, setShowModal] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    // Lấy danh sách đánh giá
    const fetchReviews = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await api.get("/reviews");

            setReviews(response.data.reviews || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể tải danh sách đánh giá"
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReviews();
    }, []);

    // Thống kê
    const totalReviews = reviews.length;

    const averageRating = totalReviews > 0
        ? (
            reviews.reduce(
                (total, review) => total + Number(review.rating || 0),
                0
            ) / totalReviews
        ).toFixed(1)
        : "0.0";

    const fiveStarReviews = reviews.filter(
        review => Number(review.rating) === 5
    ).length;

    const lowRatingReviews = reviews.filter(
        review => Number(review.rating) <= 2
    ).length;

    // Lọc và tìm kiếm
    const filteredReviews = useMemo(() => {
        return reviews.filter(review => {
            const keyword = search.toLowerCase().trim();

            const userName = review.user?.name || "";
            const userEmail = review.user?.email || "";
            const comment = review.comment || "";
            const serviceName = review.booking?.service?.name || "";
            const licensePlate =
                review.booking?.vehicle?.licensePlate || "";

            const matchesSearch =
                userName.toLowerCase().includes(keyword) ||
                userEmail.toLowerCase().includes(keyword) ||
                comment.toLowerCase().includes(keyword) ||
                serviceName.toLowerCase().includes(keyword) ||
                licensePlate.toLowerCase().includes(keyword);

            const matchesRating =
                ratingFilter === "all" ||
                Number(review.rating) === Number(ratingFilter);

            return matchesSearch && matchesRating;
        });
    }, [reviews, search, ratingFilter]);

    // Hiển thị sao
    const renderStars = (rating) => {
        return (
            <div className="review-stars">
                {[1, 2, 3, 4, 5].map(star => (
                    <FaStar
                        key={star}
                        className={
                            star <= Number(rating)
                                ? "star active"
                                : "star"
                        }
                    />
                ))}
            </div>
        );
    };

    // Định dạng ngày
    const formatDate = (date) => {
        if (!date) return "Chưa có thông tin";

        return new Date(date).toLocaleDateString("vi-VN", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric"
        });
    };

    // Xem chi tiết
    const handleView = async (review) => {
        try {
            const response = await api.get(`/reviews/${review._id}`);

            setSelectedReview(response.data.review);
            setShowModal(true);
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Không thể xem chi tiết đánh giá"
            );
        }
    };

    // Đóng modal
    const closeModal = () => {
        setShowModal(false);
        setSelectedReview(null);
    };

    // Xóa đánh giá
    const handleDelete = async (review) => {
        const confirmed = window.confirm(
            `Bạn có chắc chắn muốn xóa đánh giá của "${review.user?.name || "khách hàng"}"?`
        );

        if (!confirmed) return;

        try {
            setDeletingId(review._id);

            await api.delete(`/reviews/${review._id}`);

            setReviews(prev =>
                prev.filter(item => item._id !== review._id)
            );

            if (selectedReview?._id === review._id) {
                closeModal();
            }

            alert("Xóa đánh giá thành công");
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Xóa đánh giá thất bại"
            );
        } finally {
            setDeletingId(null);
        }
    };

    return (
        <div className="manage-reviews">

            {/* HEADER */}
            <div className="reviews-header">
                <div>
                    <h1>Quản lý đánh giá</h1>
                    <p>
                        Theo dõi và quản lý đánh giá dịch vụ từ khách hàng
                    </p>
                </div>

                <button
                    className="reviews-refresh-btn"
                    onClick={fetchReviews}
                    disabled={loading}
                >
                    <FaSyncAlt />
                    Làm mới
                </button>
            </div>

            {/* ERROR */}
            {error && (
                <div className="reviews-error">
                    {error}
                </div>
            )}

            {/* STATISTICS */}
            <div className="reviews-statistics">

                <div className="reviews-stat-card">
                    <div className="reviews-stat-icon total">
                        <FaCommentAlt />
                    </div>

                    <div>
                        <p>Tổng đánh giá</p>
                        <h3>{totalReviews}</h3>
                    </div>
                </div>

                <div className="reviews-stat-card">
                    <div className="reviews-stat-icon average">
                        <FaStar />
                    </div>

                    <div>
                        <p>Điểm trung bình</p>
                        <h3>{averageRating} / 5</h3>
                    </div>
                </div>

                <div className="reviews-stat-card">
                    <div className="reviews-stat-icon positive">
                        <FaStar />
                    </div>

                    <div>
                        <p>Đánh giá 5 sao</p>
                        <h3>{fiveStarReviews}</h3>
                    </div>
                </div>

                <div className="reviews-stat-card">
                    <div className="reviews-stat-icon negative">
                        <FaUsers />
                    </div>

                    <div>
                        <p>Đánh giá từ 1–2 sao</p>
                        <h3>{lowRatingReviews}</h3>
                    </div>
                </div>

            </div>

            {/* FILTER */}
            <div className="reviews-toolbar">

                <div className="reviews-search">
                    <FaSearch />

                    <input
                        type="text"
                        placeholder="Tìm khách hàng, email, nội dung, dịch vụ..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <select
                    value={ratingFilter}
                    onChange={e => setRatingFilter(e.target.value)}
                >
                    <option value="all">Tất cả số sao</option>
                    <option value="5">5 sao</option>
                    <option value="4">4 sao</option>
                    <option value="3">3 sao</option>
                    <option value="2">2 sao</option>
                    <option value="1">1 sao</option>
                </select>

            </div>

            {/* TABLE */}
            <div className="reviews-table-container">

                <table className="reviews-table">
                    <thead>
                        <tr>
                            <th>STT</th>
                            <th>Khách hàng</th>
                            <th>Dịch vụ</th>
                            <th>Đánh giá</th>
                            <th>Nội dung</th>
                            <th>Ngày đánh giá</th>
                            <th>Thao tác</th>
                        </tr>
                    </thead>

                    <tbody>
                        {loading ? (
                            <tr>
                                <td colSpan="7" className="reviews-empty">
                                    Đang tải dữ liệu...
                                </td>
                            </tr>
                        ) : filteredReviews.length === 0 ? (
                            <tr>
                                <td colSpan="7" className="reviews-empty">
                                    Không tìm thấy đánh giá
                                </td>
                            </tr>
                        ) : (
                            filteredReviews.map((review, index) => (
                                <tr key={review._id}>
                                    <td>{index + 1}</td>

                                    <td>
                                        <div className="review-user">
                                            <div className="review-avatar">
                                                {(review.user?.name || "K")
                                                    .charAt(0)
                                                    .toUpperCase()}
                                            </div>

                                            <div>
                                                <strong>
                                                    {review.user?.name || "Người dùng đã xóa"}
                                                </strong>

                                                <small>
                                                    {review.user?.email || "Không có email"}
                                                </small>
                                            </div>
                                        </div>
                                    </td>

                                    <td>
                                        {review.booking?.service?.name || "Không có dịch vụ"}
                                    </td>

                                    <td>
                                        {renderStars(review.rating)}
                                    </td>

                                    <td>
                                        <div
                                            className="review-comment-preview"
                                            title={review.comment}
                                        >
                                            {review.comment}
                                        </div>
                                    </td>

                                    <td>
                                        {formatDate(review.createdAt)}
                                    </td>

                                    <td>
                                        <div className="reviews-actions">

                                            <button
                                                className="view"
                                                title="Xem chi tiết"
                                                onClick={() => handleView(review)}
                                            >
                                                <FaEye />
                                            </button>

                                            <button
                                                className="delete"
                                                title="Xóa đánh giá"
                                                disabled={deletingId === review._id}
                                                onClick={() => handleDelete(review)}
                                            >
                                                <FaTrash />
                                            </button>

                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>

            </div>

            <div className="reviews-table-footer">
                Hiển thị {filteredReviews.length} / {totalReviews} đánh giá
            </div>

            {/* DETAIL MODAL */}
            {showModal && selectedReview && (
                <div
                    className="reviews-modal-overlay"
                    onClick={closeModal}
                >
                    <div
                        className="reviews-modal"
                        onClick={e => e.stopPropagation()}
                    >

                        <div className="reviews-modal-header">
                            <h2>Chi tiết đánh giá</h2>

                            <button onClick={closeModal}>
                                <FaTimes />
                            </button>
                        </div>

                        <div className="reviews-detail">

                            <div className="reviews-detail-user">
                                <div className="review-avatar large">
                                    {(selectedReview.user?.name || "K")
                                        .charAt(0)
                                        .toUpperCase()}
                                </div>

                                <div>
                                    <h3>
                                        {selectedReview.user?.name || "Người dùng đã xóa"}
                                    </h3>

                                    <p>
                                        {selectedReview.user?.email || "Không có email"}
                                    </p>
                                </div>
                            </div>

                            <div className="reviews-detail-rating">
                                {renderStars(selectedReview.rating)}
                                <strong>
                                    {selectedReview.rating} / 5 sao
                                </strong>
                            </div>

                            <div className="reviews-detail-box">
                                <div className="reviews-detail-label">
                                    <FaCommentAlt />
                                    Nội dung đánh giá
                                </div>

                                <p>{selectedReview.comment}</p>
                            </div>

                            <div className="reviews-detail-box">
                                <div className="reviews-detail-label">
                                    <FaTools />
                                    Dịch vụ
                                </div>

                                <p>
                                    {selectedReview.booking?.service?.name ||
                                        "Không có thông tin dịch vụ"}
                                </p>
                            </div>

                            <div className="reviews-detail-box">
                                <div className="reviews-detail-label">
                                    <FaCar />
                                    Phương tiện
                                </div>

                                <p>
                                    {selectedReview.booking?.vehicle
                                        ? `${selectedReview.booking.vehicle.brand || ""} ${selectedReview.booking.vehicle.model || ""} - ${selectedReview.booking.vehicle.licensePlate || ""}`
                                        : "Không có thông tin phương tiện"}
                                </p>
                            </div>

                            <div className="reviews-detail-box">
                                <div className="reviews-detail-label">
                                    <FaCalendarAlt />
                                    Ngày đánh giá
                                </div>

                                <p>
                                    {formatDate(selectedReview.createdAt)}
                                </p>
                            </div>

                            <button
                                className="reviews-delete-detail"
                                disabled={deletingId === selectedReview._id}
                                onClick={() => handleDelete(selectedReview)}
                            >
                                <FaTrash />
                                Xóa đánh giá
                            </button>

                        </div>

                    </div>
                </div>
            )}

        </div>
    );
};

export default ManageReviews;
