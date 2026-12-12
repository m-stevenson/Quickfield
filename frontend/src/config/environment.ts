export const IS_DEV_MODE = import.meta.env.MODE === "development";

export const IS_DEMO_MODE = import.meta.env.MODE === "demo";

export const API_URL = import.meta.env.VITE_API_URL;

if (!IS_DEV_MODE && !IS_DEMO_MODE) {
  throw new Error("Unsupported application mode");
}

if (IS_DEV_MODE && !API_URL) {
  throw new Error("Backend API URL is not configured");
}
