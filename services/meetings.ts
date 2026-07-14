import api from "./api";

export const meetingService = {
  list: () => api.get("/meetings"),

  update: (id: number, data: any) => api.put(`/meetings/${id}`, data),

  confirm: (id: number) => api.post(`/meetings/${id}/confirm`),

  reject: (id: number, reason: string) =>
    api.post(`/meetings/${id}/reject`, { reason }),

  cancel: (id: number) => api.post(`/meetings/${id}/cancel`),
};
