
import api from "./api";

// Lấy danh sách dịch vụ đang hoạt động
export const getServices = async () => {
  const response = await api.get("/services");
  return response.data;
};

// Lấy chi tiết một dịch vụ
export const getServiceById = async (id) => {
  const response = await api.get(`/services/${id}`);
  return response.data;
};
