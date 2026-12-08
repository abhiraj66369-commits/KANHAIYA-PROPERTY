import { apiClient } from "./apiClient";

export const supportApi = {
  async submitContact(input: { fullName: string; email: string; subject: string; message: string }) {
    await apiClient.post("/support", input);
  },
};
