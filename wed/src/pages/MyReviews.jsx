
import React, { useEffect, useState } from "react";

import {
    FaStar,
    FaRegStar,
    FaEdit,
    FaTrash,
    FaCommentDots,
    FaCar,
    FaCalendarAlt,
    FaSyncAlt,
    FaCheckCircle,
    FaTimes,
    FaPaperPlane
} from "react-icons/fa";

import { getMyBookings } from "../services/bookingService";

import {
    getMyReviews,
    createReview,
    updateReview,
    deleteReview
} from "../services/reviewService";

import "./MyReviews.css";

function MyReviews() {
    const [reviews, setReviews] = useState([]);
    const [bookings, setBookings] = useState([]);

    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const [selectedBooking, setSelectedBooking] = useState(null);
    const [editingReview, setEditingReview] = useState(null);

    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");

    // Tải dữ liệu
    const fetchData = async () => {
        try {
            setLoading(true);
            setError("");

            const [reviewData, bookingData] = await Promise.all([
                getMyReviews(),
                getMyBookings()
            ]);

            setReviews(reviewData.reviews || []);
            setBookings(bookingData.bookings || []);

        } catch (err) {
            console.error("Lỗi tải đánh giá:", err);

            setError(
                err.response?.data?.message ||
                "Không thể tải dữ liệu đánh giá."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // Lịch đã được đánh giá
    const reviewedBookingIds = reviews.map((review) => {
        return review.booking?._id || review.booking;
    });

    // Chỉ lấy lịch đã hoàn thành và chưa đánh giá
    const eligibleBookings = bookings.filter((booking) => {
        return (
            booking.status === "completed" &&
            !reviewedBookingIds.includes(booking._id)
        );
    });

    // Định dạng ngày
    const formatDate = (date) => {
        if (!date) return "Chưa cập nhật";

        return new Date(date).toLocaleDateString("vi-VN");
    };

    // Định dạng tiền
    const formatMoney = (amount) => {
        return Number(amount || 0).toLocaleString("vi-VN") + " đ";
    };

    // Mở form đánh giá
    const openCreateForm = (booking) => {
        setSelectedBooking(booking);
        setEditingReview(null);
        setRating(5);
        setComment("");
        setError("");
        setSuccess("");
    };

    // Mở form sửa đánh giá
    const openEditForm = (review) => {
        setEditingReview(review);
        setSelectedBooking(null);
        setRating(review.rating);
        setComment(review.comment);
        setError("");
        setSuccess("");
    };

    // Đóng form
    const closeForm = () => {
        setSelectedBooking(null);
        setEditingReview(null);
        setRating(5);
        setComment("");
        setError("");
    };

    // Gửi đánh giá
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!comment.trim()) {
            setError("Vui lòng nhập nội dung đánh giá.");
            return;
        }

        if (rating < 1 || rating > 5) {
            setError("Vui lòng chọn số sao từ 1 đến 5.");
            return;
        }

        try {
            setSubmitting(true);
            setError("");

            if (editingReview) {
                await updateReview(editingReview._id, {
                    rating,
                    comment: comment.trim()
                });

                setSuccess("Cập nhật đánh giá thành công!");
            } else {
                await createReview({
                    bookingId: selectedBooking._id,
                    rating,
                    comment: comment.trim()
                });

                setSuccess("Gửi đánh giá thành công!");
            }

            closeForm();
            await fetchData();

            setSuccess(
                editingReview
                    ? "Cập nhật đánh giá thành công!"
                    : "Gửi đánh giá thành công!"
            );

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể gửi đánh giá. Vui lòng thử lại."
            );
        } finally {
            setSubmitting(false);
        }
    };

    // Xóa đánh giá
    const handleDelete = async (reviewId) => {
        const confirmed = window.confirm(
            "Bạn có chắc chắn muốn xóa đánh giá này không?"
        );

        if (!confirmed) return;

        try {
            setError("");
            setSuccess("");

            await deleteReview(reviewId);

            setSuccess("Xóa đánh giá thành công!");

            await fetchData();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Không thể xóa đánh giá."
            );
        }
    };

    // Hiển thị sao
    const renderStars = (score) => {
        return (
            <div className="review-stars">
                {[1, 2, 3, 4, 5].map((star) => (
                    <span key={star}>
                        {star <= score ? (
                            <FaStar />
                        ) : (
                            <FaRegStar />
                        )}
                    </span>
                ))}
            </div>
        );
    };

    if (loading) {
        return (
            <div className="my-reviews-page">
                <div className="reviews-loading">
                    <FaSyncAlt className="reviews-spinner" />
                    <span>Đang tải đánh giá...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="my-reviews-page">

            {/* HEADER */}
            <div className="reviews-heading">
                <div>
                    <span className="reviews-subtitle">
                        AUTO CARE CUSTOMER
                    </span>

                    <h1>Đánh giá dịch vụ</h1>

                    <p>
                        Chia sẻ trải nghiệm và quản lý đánh giá dịch vụ
                        của bạn.
                    </p>
                </div>

                <button
                    className="reviews-refresh"
                    onClick={fetchData}
                >
                    <FaSyncAlt />
                    Làm mới
                </button>
            </div>

            {/* THÔNG BÁO */}
            {error && (
                <div className="reviews-alert error">
                    {error}
                </div>
            )}

            {success && (
                <div className="reviews-alert success">
                    {success}
                </div>
            )}

            {/* THỐNG KÊ */}
            <div className="reviews-stat-grid">

                <div className="reviews-stat-card">
                    <div className="reviews-stat-icon blue">
                        <FaCommentDots />
                    </div>

                    <div>
                        <span>Tổng đánh giá</span>
                        <strong>{reviews.length}</strong>
                    </div>
                </div>

                <div className="reviews-stat-card">
                    <div className="reviews-stat-icon green">
                        <FaCheckCircle />
                    </div>

                    <div>
                        <span>Đã hoàn thành</span>
                        <strong>
                            {bookings.filter(
                                (booking) => booking.status === "completed"
                            ).length}
                        </strong>
                    </div>
                </div>

                <div className="reviews-stat-card">
                    <div className="reviews-stat-icon orange">
                        <FaStar />
                    </div>

                    <div>
                        <span>Chờ đánh giá</span>
                        <strong>{eligibleBookings.length}</strong>
                    </div>
                </div>

            </div>

            {/* LỊCH CHỜ ĐÁNH GIÁ */}
            <section className="reviews-section">

                <div className="reviews-section-heading">
                    <h2>Dịch vụ chờ đánh giá</h2>

                    <p>
                        Chỉ những lịch đặt đã hoàn thành mới được đánh giá.
                    </p>
                </div>

                {eligibleBookings.length === 0 ? (
                    <div className="reviews-empty">
                        <FaCommentDots />

                        <h3>Không có dịch vụ chờ đánh giá</h3>

                        <p>
                            Khi dịch vụ được hoàn thành, bạn có thể
                            gửi đánh giá tại đây.
                        </p>
                    </div>
                ) : (
                    <div className="review-booking-list">

                        {eligibleBookings.map((booking) => (
                            <div
                                className="review-booking-card"
                                key={booking._id}
                            >
                                <div className="review-booking-info">

                                    <h3>
                                        {booking.service?.name ||
                                            "Dịch vụ Auto Care"}
                                    </h3>

                                    <p>
                                        <FaCar />
                                        {booking.vehicle?.brand || ""}
                                        {" "}
                                        {booking.vehicle?.model || ""}
                                        {" - "}
                                        {booking.vehicle?.licensePlate || ""}
                                    </p>

                                    <p>
                                        <FaCalendarAlt />
                                        {formatDate(booking.bookingDate)}
                                    </p>

                                    <strong>
                                        {formatMoney(booking.totalPrice)}
                                    </strong>

                                </div>

                                <div className="review-booking-action">
                                    <span className="review-completed">
                                        <FaCheckCircle />
                                        Đã hoàn thành
                                    </span>

                                    <button
                                        onClick={() =>
                                            openCreateForm(booking)
                                        }
                                    >
                                        <FaStar />
                                        Viết đánh giá
                                    </button>
                                </div>
                            </div>
                        ))}

                    </div>
                )}

            </section>

            {/* DANH SÁCH ĐÁNH GIÁ */}
            <section className="reviews-section">

                <div className="reviews-section-heading">
                    <h2>Đánh giá của tôi</h2>

                    <p>
                        Danh sách những đánh giá bạn đã gửi.
                    </p>
                </div>

                {reviews.length === 0 ? (
                    <div className="reviews-empty">
                        <FaCommentDots />

                        <h3>Bạn chưa có đánh giá nào</h3>

                        <p>
                            Hãy đánh giá sau khi sử dụng dịch vụ
                            để giúp Auto Care cải thiện chất lượng.
                        </p>
                    </div>
                ) : (
                    <div className="review-list">

                        {reviews.map((review) => {
                            const booking = review.booking || {};

                            return (
                                <div
                                    className="review-card"
                                    key={review._id}
                                >
                                    <div className="review-card-top">

                                        <div>
                                            <h3>
                                                {booking.service?.name ||
                                                    "Dịch vụ Auto Care"}
                                            </h3>

                                            <span className="review-date">
                                                Ngày đánh giá:{" "}
                                                {formatDate(review.createdAt)}
                                            </span>
                                        </div>

                                        <span className="review-done">
                                            <FaCheckCircle />
                                            Đã đánh giá
                                        </span>

                                    </div>

                                    {renderStars(review.rating)}

                                    <p className="review-comment">
                                        {review.comment}
                                    </p>

                                    <div className="review-card-footer">

                                        <span>
                                            <FaCar />
                                            {" "}
                                            {booking.vehicle?.licensePlate ||
                                                "Thông tin xe"}
                                        </span>

                                        <div className="review-actions">

                                            <button
                                                className="review-edit-button"
                                                onClick={() =>
                                                    openEditForm(review)
                                                }
                                            >
                                                <FaEdit />
                                                Sửa
                                            </button>

                                            <button
                                                className="review-delete-button"
                                                onClick={() =>
                                                    handleDelete(review._id)
                                                }
                                            >
                                                <FaTrash />
                                                Xóa
                                            </button>

                                        </div>

                                    </div>
                                </div>
                            );
                        })}

                    </div>
                )}

            </section>

            {/* FORM ĐÁNH GIÁ */}
            {(selectedBooking || editingReview) && (
                <div className="review-modal-overlay">

                    <div className="review-modal">

                        <button
                            type="button"
                            className="review-modal-close"
                            onClick={closeForm}
                        >
                            <FaTimes />
                        </button>

                        <div className="review-modal-heading">
                            <FaStar />

                            <h2>
                                {editingReview
                                    ? "Chỉnh sửa đánh giá"
                                    : "Đánh giá dịch vụ"}
                            </h2>

                            <p>
                                Chia sẻ cảm nhận của bạn về dịch vụ.
                            </p>
                        </div>

                        <form onSubmit={handleSubmit}>

                            <label>Chất lượng dịch vụ</label>

                            <div className="review-rating-picker">
                                {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                        type="button"
                                        key={star}
                                        onClick={() => setRating(star)}
                                        className={
                                            star <= rating ? "active" : ""
                                        }
                                    >
                                        <FaStar />
                                    </button>
                                ))}
                            </div>

                            <p className="review-rating-label">
                                {rating === 5 && "Rất hài lòng"}
                                {rating === 4 && "Hài lòng"}
                                {rating === 3 && "Bình thường"}
                                {rating === 2 && "Chưa hài lòng"}
                                {rating === 1 && "Rất không hài lòng"}
                            </p>

                            <label htmlFor="review-comment">
                                Nội dung đánh giá
                            </label>

                            <textarea
                                id="review-comment"
                                value={comment}
                                onChange={(e) =>
                                    setComment(e.target.value)
                                }
                                placeholder="Nhập nhận xét của bạn..."
                                maxLength={1000}
                                rows={5}
                                required
                            />

                            <div className="review-character-count">
                                {comment.length}/1000 ký tự
                            </div>

                            {error && (
                                <div className="reviews-alert error">
                                    {error}
                                </div>
                            )}

                            <button
                                type="submit"
                                className="review-submit-button"
                                disabled={submitting}
                            >
                                <FaPaperPlane />

                                {submitting
                                    ? "Đang gửi..."
                                    : editingReview
                                        ? "Cập nhật đánh giá"
                                        : "Gửi đánh giá"}
                            </button>

                        </form>

                    </div>

                </div>
            )}

        </div>
    );
}

export default MyReviews;
