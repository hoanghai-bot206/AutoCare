
import api from "./api";

// Lấy danh sách thông báo
export const getNotifications = async () => {
    const response = await api.get("/notifications");
    return response.data;
};

// Lấy số thông báo chưa đọc
export const getUnreadCount = async () => {
    const response = await api.get("/notifications/unread-count");
    return response.data;
};

// Đánh dấu một thông báo đã đọc
export const markNotificationAsRead = async (id) => {
    const response = await api.put(`/notifications/${id}/read`);
    return response.data;
};

// Đánh dấu tất cả đã đọc
export const markAllNotificationsAsRead = async () => {
    const response = await api.put("/notifications/read-all");
    return response.data;
};

// Xóa một thông báo
export const deleteNotification = async (id) => {
    const response = await api.delete(`/notifications/${id}`);
    return response.data;
};

// Xóa tất cả thông báo
export const deleteAllNotifications = async () => {
    const response = await api.delete("/notifications/delete-all");
    return response.data;
};

// Thông báo cho các chuông cập nhật lại số lượng
export const notifyNotificationCountChanged = () => {
    window.dispatchEvent(
        new Event("notification-count-updated")
    );
};
