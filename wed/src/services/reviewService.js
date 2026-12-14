
import api from "./api";

// Lấy đánh giá của khách hàng đang đăng nhập
export const getMyReviews = async () => {
    const response = await api.get("/reviews/my");
    return response.data;
};

// Tạo đánh giá
export const createReview = async (reviewData) => {
    const response = await api.post("/reviews", reviewData);
    return response.data;
};

// Cập nhật đánh giá
export const updateReview = async (reviewId, reviewData) => {
    const response = await api.put(`/reviews/${reviewId}`, reviewData);
    return response.data;
};

// Xóa đánh giá
export const deleteReview = async (reviewId) => {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response.data;
};

//public
export const getAllReviews = async () => {
    const response = await api.get("/reviews");
    return response.data;
};
