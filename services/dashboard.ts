import api from "./api";

export const dashboardService = {
  getStudentDashboard: () => api.get("/student/dashboard"),
  getLecturerDashboard: () => api.get("/lecturer/dashboard"),
};
