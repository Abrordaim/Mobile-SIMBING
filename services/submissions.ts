import api from "./api";

export const submissionService = {
  list: () => api.get("/submissions"),

  show: (id: number) => api.get(`/submissions/${id}`),

  create: (formData: FormData) =>
    api.post("/submissions", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
};
