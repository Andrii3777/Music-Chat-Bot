import env from "../configs/config.js";

const options = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "User Management REST API",
      version: "1.0.0",
      description:
        "This project is a REST API server built using **Express.js** and **PostgreSQL**, designed to manage users and their interests. It provides a simple yet powerful interface for user registration, authentication, and interest management. The API supports CRUD operations for users and interests, as well as advanced filtering to search for users based on their interests and other criteria.",
    },
    servers: [
      {
        url: `http://localhost:${env.APP_PORT}${env.API_BASE_PATH}`,
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        BearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
          description: "Enter your access token in the format: Bearer <token>",
        },
      },
      schemas: {
        // User Schema
        User: {
          type: "object",
          required: ["email", "password"],
          properties: {
            id: {
              type: "integer",
              description: "The auto-generated ID of the user",
            },
            email: {
              type: "string",
              format: "email",
              description: "The email of the user",
            },
            password: {
              type: "string",
              description: "The password of the user",
            },
            registration_date: {
              type: "string",
              format: "date-time",
              description: "The registration date of the user",
            },
          },
          example: {
            id: 1,
            email: "john.doe@example.com",
            password: "Password123",
            registration_date: "2023-10-01T12:00:00Z",
          },
        },

        // Auth Request Schema
        SignupRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: {
              type: "string",
              format: "email",
              description: "The email of the user",
            },
            password: {
              type: "string",
              description: "The password of the user",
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
              description: "The email of the user",
            },
            password: {
              type: "string",
              description: "The password of the user",
            },
          },
          example: {
            email: "john.doe@example.com",
            password: "Password123",
          },
        },

        // Auth Response Schema
        AuthResponse: {
          type: "object",
          properties: {
            accessToken: {
              type: "string",
              description: "The access token for authenticated requests",
            },
            refreshToken: {
              type: "string",
              description: "The refresh token for generating new access tokens",
            },
          },
          example: {
            accessToken: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
          },
        },
      },
      responses: {
        400: {
          description: "Bad request - invalid input data",
          contents: "application/json",
        },
        401: {
          description: "Unauthorized - invalid or missing access token",
          contents: "application/json",
        },
        404: {
          description: "Not found - the resource was not found",
          contents: "application/json",
        },
        500: {
          description: "Internal server error",
          contents: "application/json",
        },
      },
    },
  },
  apis: ["./src/routes/*.js"], // Path to the API routes
};

export default options;
