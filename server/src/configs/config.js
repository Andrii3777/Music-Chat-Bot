import dotenv from "dotenv";
dotenv.config();

const env = {
  APP_PORT: Number(process.env.APP_PORT) || 3002,
  API_BASE_PATH: process.env.API_BASE_PATH || "/api/v1",

  CLIENT_URL: process.env.CLIENT_URL,

  POSTGRES_HOST: process.env.POSTGRES_HOST || "localhost",
  POSTGRES_PORT: Number(process.env.POSTGRES_PORT) || 5432,
  POSTGRES_USER: process.env.POSTGRES_USER || "postgres",
  POSTGRES_PASSWORD: process.env.POSTGRES_PASSWORD,
  POSTGRES_DATABASE: process.env.POSTGRES_DATABASE,

  JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET, // Secret key for signing access tokens
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET, // Secret key for signing refresh tokens

  ACCESS_TOKEN_AGE_SECONDS: Number(process.env.ACCESS_TOKEN_AGE_SECONDS), // Access token lifetime in seconds
  REFRESH_TOKEN_AGE_SECONDS: Number(process.env.REFRESH_TOKEN_AGE_SECONDS), // Refresh token lifetime in seconds

  EMAIL_USER: process.env.EMAIL_USER,
  EMAIL_PASS: process.env.EMAIL_PASS,

  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
  GOOGLE_CALLBACK_URL: process.env.GOOGLE_CALLBACK_URL,

  GROQ_API_KEY: process.env.GROQ_API_KEY,

  SPOTIFY_CLIENT_ID: process.env.SPOTIFY_CLIENT_ID,
  SPOTIFY_CLIENT_SECRET: process.env.SPOTIFY_CLIENT_SECRET,
};

export default env;
