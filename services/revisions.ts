import api from "./api";

export const revisionService = {
  /** Student: get own threads. Lecturer: get student list or student threads */
  list: (studentId?: number) =>
    api.get("/revisions", { params: studentId ? { student_id: studentId } : {} }),

  addComment: (submissionId: number, text: string) =>
    api.post(`/revisions/${submissionId}/comment`, { text }),

  toggleResolve: (submissionId: number) =>
    api.post(`/revisions/${submissionId}/toggle-resolve`),

  submitDecision: (submissionId: number, decision: string, feedback: string) =>
    api.post(`/revisions/${submissionId}/decision`, { decision, feedback }),
};
