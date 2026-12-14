
import api from "./api";

// Lấy thông tin hồ sơ
export const getProfile = async () => {
    const response = await api.get("/users/profile");
    return response.data;
};

// Cập nhật thông tin hồ sơ
export const updateProfile = async (profileData) => {
    const response = await api.put(
        "/users/profile",
        profileData
    );

    return response.data;
};

// Đổi mật khẩu
export const changePassword = async (passwordData) => {
    const response = await api.put(
        "/users/change-password",
        passwordData
    );

    return response.data;
};
