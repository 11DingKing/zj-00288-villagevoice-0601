import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:3002/api",
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("admin_token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("admin_token");
      localStorage.removeItem("admin_user");
      if (window.location.pathname.startsWith("/admin")) {
        window.location.href = "/admin/login";
      }
    }
    return Promise.reject(error);
  },
);

export default api;

export const publicApi = {
  getOverview: () => api.get("/stats/overview"),
  getExhibitions: () => api.get("/exhibitions"),
  getExhibition: (slug) => api.get(`/exhibitions/${slug}`),
  getStories: (params) => api.get("/stories", { params }),
  getStory: (id) => api.get(`/stories/${id}`),
  submitStory: (data) => api.post("/stories", data),
  queryByNumber: (number) => api.get(`/stories/by-number/${number}`),
  likeStory: (id) => api.post(`/stories/${id}/like`),
  getComments: (storyId, params) => api.get(`/comments/${storyId}`, { params }),
  addComment: (storyId, data) => api.post(`/comments/${storyId}`, data),
  getStatsByProvince: () => api.get("/stats/by-province"),
  getStatsByTheme: () => api.get("/stats/by-theme"),
};

export const adminApi = {
  login: (data) => api.post("/admin/login", data),
  getDashboard: () => api.get("/admin/stats/dashboard"),
  getStories: (params) => api.get("/admin/stories", { params }),
  getStory: (id) => api.get(`/admin/stories/${id}`),
  updateStory: (id, data) => api.put(`/admin/stories/${id}`, data),
  deleteStory: (id) => api.delete(`/admin/stories/${id}`),
  getExhibitions: () => api.get("/admin/exhibitions"),
  getExhibition: (id) => api.get(`/admin/exhibitions/${id}`),
  createExhibition: (data) => api.post("/admin/exhibitions", data),
  updateExhibition: (id, data) => api.put(`/admin/exhibitions/${id}`, data),
  deleteExhibition: (id) => api.delete(`/admin/exhibitions/${id}`),
  addStoryToExhibition: (exhibitionId, data) =>
    api.post(`/admin/exhibitions/${exhibitionId}/stories`, data),
  removeStoryFromExhibition: (exhibitionId, storyId) =>
    api.delete(`/admin/exhibitions/${exhibitionId}/stories/${storyId}`),
  reorderStories: (exhibitionId, order) =>
    api.put(`/admin/exhibitions/${exhibitionId}/stories/reorder`, { order }),
  getComments: (params) => api.get("/admin/stats/comments", { params }),
  approveComment: (id) => api.put(`/admin/comments/${id}/approve`),
  deleteComment: (id) => api.delete(`/admin/comments/${id}`),
};
