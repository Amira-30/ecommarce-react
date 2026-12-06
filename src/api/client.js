import axios from "axios";
import { getToken } from "../utils/auth";

/**
 * Base URL of the Route Academy e-commerce API (the same API documented in the
 * Postman collection of the assignment).
 */
export const API_BASE_URL = "https://ecommerce.routemisr.com/api/v1";

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Every request carries the user token when the user is logged in.
client.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.token = token;
  }
  return config;
});

// Turn any API error into a predictable object with a readable message.
client.interceptors.response.use(
  (response) => response,
  (error) => {
    const data = error?.response?.data;
    let message =
      data?.message ||
      data?.errors?.msg ||
      data?.error ||
      error.message ||
      "Something went wrong, please try again";

    if (typeof message !== "string") {
      message = "Something went wrong, please try again";
    }

    error.friendlyMessage = message;
    return Promise.reject(error);
  }
);

export default client;
