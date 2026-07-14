import api from "./api";

export const profileService = {
  get: () => api.get("/profile"),

  update: (data: any) => api.put("/profile", data),

  savePushToken: (token: string) => api.post("/push-token", { token }),
};
