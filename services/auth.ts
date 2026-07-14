import api from "./api";

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
  password_confirmation: string;
  role?: "student" | "lecturer";
}

export interface GoogleLoginPayload {
  access_token?: string;
  id_token?: string;
}

export interface OnboardingPayload {
  // Student
  nim?: string;
  semester?: number;
  department?: string;
  faculty?: string;
  // Lecturer
  nidn?: string;
  specialization?: string;
}

export const authService = {
  login: (data: LoginPayload) => api.post("/login", data),

  register: (data: RegisterPayload) => api.post("/register", data),

  googleLogin: (data: GoogleLoginPayload) => api.post("/google-login", data),

  onboarding: (data: OnboardingPayload) => api.post("/onboarding", data),

  logout: () => api.post("/logout"),

  getUser: () => api.get("/user"),
};
