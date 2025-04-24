import env from "../configs/config.js";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "Stage 2 Entertainment Chat-Bot API",
      version: "1.0.0",
      description: `This is the REST API for the Stage 2 Entertainment Chat-Bot. The system helps users receive music suggestions based on their preferences. 
        Includes authentication (signup, login, Google OAuth), session management using cookies, and integration with AI (Langchain) and data APIs.`,
    },
    servers: [
      {
        url: `http://localhost:${env.APP_PORT}${env.API_BASE_PATH}`,
        description: "Development server",
      },
    ],
    components: {
      schemas: {
        SignupRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              description: "User email",
            },
            password: {
              type: "string",
              description: "User password",
              minLength: 6,
            },
          },
          example: {
            email: "john.doe@example.com",
            password: "Password123",
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              description: "User email",
            },
            password: {
              type: "string",
              description: "User password",
            },
          },
          example: {
            email: "john.doe@example.com",
            password: "Password123",
          },
        },
        AuthResponse: {
          type: "object",
          properties: {
            userId: {
              type: "string",
              description: "ID of the authenticated user",
            },
          },
          example: {
            userId: "64aab4e8c932f129f8d1f0d0",
          },
        },
      },
      responses: {
        400: { description: "Invalid input" },
        401: { description: "Unauthorized" },
        500: { description: "Internal server error" },
      },
    },
  },
  apis: ["./src/routes/*.js"],
};

export default options;
