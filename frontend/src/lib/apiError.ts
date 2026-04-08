import axios from "axios";

type ValidationErr = { msg?: string; message?: string };

export function getApiErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
      return "Cannot reach the server. Start the backend (e.g. npm run dev in the backend folder) and check VITE_API_URL.";
    }

    const data = error.response?.data as
      | { message?: string; errors?: ValidationErr[] }
      | undefined;

    if (data?.message === "Validation failed" && Array.isArray(data.errors) && data.errors.length > 0) {
      const parts = data.errors.map((e) => e.msg || e.message).filter(Boolean);
      if (parts.length) return parts.join(" ");
    }

    if (data?.message && typeof data.message === "string") {
      return data.message;
    }

    if (error.response?.status === 409) {
      return "This email is already registered. Log in or use another email.";
    }

    if (error.response?.status === 500) {
      return "Server error. Try again in a moment.";
    }
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "Something went wrong. Please try again.";
}
