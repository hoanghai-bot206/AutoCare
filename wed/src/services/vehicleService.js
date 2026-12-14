
import api from "./api";

// Lấy danh sách xe của khách hàng
export const getMyVehicles = async () => {
    const response = await api.get("/vehicles/my");
    return response.data;
};

// Lấy chi tiết xe
export const getVehicleById = async (id) => {
    const response = await api.get(`/vehicles/${id}`);
    return response.data;
};

// Thêm xe
export const createVehicle = async (vehicleData) => {
    const response = await api.post("/vehicles", vehicleData);
    return response.data;
};

// Cập nhật xe
export const updateVehicle = async (id, vehicleData) => {
    const response = await api.put(`/vehicles/${id}`, vehicleData);
    return response.data;
};

// Xóa xe
export const deleteVehicle = async (id) => {
    const response = await api.delete(`/vehicles/${id}`);
    return response.data;
};
