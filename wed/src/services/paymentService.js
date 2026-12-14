
import api from "./api";

// Khách hàng lấy danh sách thanh toán của mình
export const getMyPayments = async () => {
    const response = await api.get("/payments/my");
    return response.data;
};

// Khách hàng tạo yêu cầu thanh toán
export const createPayment = async (paymentData) => {
    const response = await api.post("/payments", paymentData);
    return response.data;
};

// Xem chi tiết thanh toán
export const getPaymentById = async (id) => {
    const response = await api.get(`/payments/${id}`);
    return response.data;
};
