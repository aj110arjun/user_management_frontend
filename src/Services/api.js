import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api/auth";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("access_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

export const registerUser = async (userData) => {
  const response = await api.post("/register/", userData);
  return response.data;
};

export const loginUser = async (credentials) => {
  const response = await api.post("/login/", credentials);
  return response.data;
};

export const logoutUser = async (refreshToken) => {
  const response = await api.post("/logout/", { refresh_token: refreshToken });
  return response.data;
};

export const getProfile = async () => {
  const response = await api.get("/profile/");
  return response.data;
};

export const updateProfile = async (profileData) => {
  const response = await api.put("/profile/", profileData);
  return response.data;
};

export const changePassword = async (passwordData) => {
  const response = await api.post("/change-password/", passwordData);
  return response.data;
};

export const getUserActivities = async () => {
  const response = await api.get("/activities/");
  return response.data;
};

export default api;
