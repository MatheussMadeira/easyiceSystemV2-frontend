import axios from "axios";

const api = axios.create({
  baseURL: "https://easyicesystemv2-backend.onrender.com/api",
  //baseURL: "https://easyicesystemv2-backend-production.up.railway.app/api",
  //baseURL: "http://localhost:3001/api",
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("@EasyIce:token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  },
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      if (!window.location.pathname.includes("/login")) {
        localStorage.removeItem("@EasyIce:token");
        localStorage.removeItem("@EasyIce:user");
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  },
);

export default api;
