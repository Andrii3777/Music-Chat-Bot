const env = {
  BASE_URL: import.meta.env.VITE_BASE_URL,
  BASE_PATH: import.meta.env.VITE_BASE_PATH,
  FULL_URL: import.meta.env.VITE_BASE_URL + import.meta.env.VITE_BASE_PATH,
};

export default env;
