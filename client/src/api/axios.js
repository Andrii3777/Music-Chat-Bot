import axios from "axios";
import env from "../configs/config.js";

// Flag to prevent multiple concurrent token refresh requests
let isRefreshing = false;

// Queue to store failed requests while token is being refreshed
let failedQueue = [];

// Process all queued requests after token refresh completes
const processQueue = (error, token = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve();
    }
  });
  failedQueue = []; // Clear the queue after processing
};

// Create base API instance
const api = axios.create({
  baseURL: env.FULL_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // Required for HttpOnly cookies to be sent automatically
});

// Create protected API instance for authenticated routes
const protectedApi = axios.create({
  baseURL: env.FULL_URL,
  headers: { "Content-Type": "application/json" },
  withCredentials: true, // Send cookies with every request
});

// Request interceptor - removed manual Authorization header since we're using HttpOnly cookies
protectedApi.interceptors.request.use((config) => config);

// Response interceptor to handle token refresh
protectedApi.interceptors.response.use(
  (response) => response, // Pass through successful responses
  async (error) => {
    const originalRequest = error.config;

    // Only attempt refresh if:
    // 1. Received 401 Unauthorized
    // 2. Haven't already retried this request
    // 3. Not a request to refresh endpoint (to prevent infinite loops)
    if (shouldRetry(error, originalRequest)) {
      if (isRefreshing) {
        // If refresh is already in progress, add to queue
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then(() => protectedApi(originalRequest)) // Retry after refresh
          .catch((err) => Promise.reject(err));
      }

      isRefreshing = true;
      originalRequest._retry = true; // Mark request as retried

      try {
        // Attempt to refresh tokens - new cookies will be set automatically
        await api.get("auth/refresh");

        // Process all queued requests with fresh cookies
        processQueue(null);

        // Retry the original request
        return protectedApi(originalRequest);
      } catch (refreshError) {
        // If refresh fails, reject all queued requests
        processQueue(refreshError);
        return Promise.reject(refreshError);
      } finally {
        isRefreshing = false; // Reset flag
      }
    }

    // For non-401 errors, reject normally
    return Promise.reject(error);
  },
);

/**
 * Determines if a failed request should trigger token refresh
 * @param {Error} error - The axios error object
 * @param {Object} originalRequest - The original request config
 * @returns {boolean} True if request should be retried after refresh
 */
const shouldRetry = (error, originalRequest) => {
  return (
    error.response?.status === 401 &&
    !originalRequest._retry &&
    originalRequest.url !== "/auth/refresh" // Prevent infinite refresh loops
  );
};

export { protectedApi, api };
