
import api from "./api";

// Customer lấy danh sách lịch đặt của mình
export const getMyBookings = async () => {
    const response = await api.get("/bookings/my");
    return response.data;
};

// Customer tạo lịch đặt dịch vụ
export const createBooking = async (bookingData) => {
    const response = await api.post("/bookings", bookingData);
    return response.data;
};

// Customer hủy lịch đặt
export const cancelBooking = async (bookingId) => {
    const response = await api.patch(`/bookings/${bookingId}/cancel`);
    return response.data;
};
