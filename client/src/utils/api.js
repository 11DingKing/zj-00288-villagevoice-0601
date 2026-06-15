import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.DEV ? "/api" : `${window.location.origin}/api`,
  timeout: 60000,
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
  getExhibitionTimeline: (slug) => api.get(`/exhibitions/${slug}/timeline`),
  getExhibitionMap: (slug) => api.get(`/exhibitions/${slug}/map`),
  getExhibitionStorySequence: (slug) => api.get(`/exhibitions/${slug}/story-sequence`),
  getGuidedTour: () => api.get("/guided-tour"),
  getStories: (params) => api.get("/stories", { params }),
  getStory: (id) => api.get(`/stories/${id}`),
  getStoryMedia: (id, selected = false) =>
    api.get(`/stories/${id}/media`, { params: { selected: selected ? 1 : 0 } }),
  submitStory: (data) => api.post("/stories", data),
  uploadMedia: (files, onProgress, storyId = null) => {
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    if (storyId) formData.append("story_id", storyId);
    return api.post("/media/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: onProgress
        ? (e) => onProgress(Math.round((e.loaded * 100) / e.total))
        : undefined,
    });
  },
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
  getStoryMedia: (id) => api.get(`/admin/stories/${id}/media`),
  uploadStoryMedia: (id, files, onProgress) => {
    const formData = new FormData();
    files.forEach((f) => formData.append("files", f));
    return api.post(`/admin/stories/${id}/media`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: onProgress
        ? (e) => onProgress(Math.round((e.loaded * 100) / e.total))
        : undefined,
    });
  },
  updateMedia: (id, data) => api.put(`/admin/media/${id}`, data),
  batchSelectMedia: (storyId, selectedIds) =>
    api.put(`/admin/stories/${storyId}/media/batch-select`, {
      selected_ids: selectedIds,
    }),
  deleteMedia: (id) => api.delete(`/admin/media/${id}`),
  getExhibitions: () => api.get("/admin/exhibitions"),
  getExhibition: (id) => api.get(`/admin/exhibitions/${id}`),
  createExhibition: (data) => api.post("/admin/exhibitions", data),
  updateExhibition: (id, data) => api.put(`/admin/exhibitions/${id}`, data),
  deleteExhibition: (id) => api.delete(`/admin/exhibitions/${id}`),
  setExhibitionOrganization: (id, mode) =>
    api.put(`/admin/exhibitions/${id}/organization`, {
      organization_mode: mode,
    }),
  addStoryToExhibition: (exhibitionId, data) =>
    api.post(`/admin/exhibitions/${exhibitionId}/stories`, data),
  removeStoryFromExhibition: (exhibitionId, storyId) =>
    api.delete(`/admin/exhibitions/${exhibitionId}/stories/${storyId}`),
  reorderStories: (exhibitionId, order) =>
    api.put(`/admin/exhibitions/${exhibitionId}/stories/reorder`, { order }),
  updateStoryMeta: (exhibitionId, storyId, data) =>
    api.put(`/admin/exhibitions/${exhibitionId}/stories/${storyId}/meta`, data),
  getStoriesMeta: (exhibitionId) => api.get(`/admin/exhibitions/${exhibitionId}/stories/meta`),
  getComments: (params) => api.get("/admin/stats/comments", { params }),
  approveComment: (id) => api.put(`/admin/comments/${id}/approve`),
  deleteComment: (id) => api.delete(`/admin/comments/${id}`),
  getStatsByProvince: () => api.get("/admin/stats/by-province"),
  getStatsByTheme: () => api.get("/admin/stats/by-theme"),
};
