import swaggerJSDoc from "swagger-jsdoc";

const swaggerOptions = {
  swaggerDefinition: {
    myapi: "3.0.0",
    info: {
      title: "User API",
      version: "1.0.0",
      description: "API documentation",
    },
    servers: [
      {
        url: "http://localhost:3002/api",
        description: "Local server",
      },
    ],
  },
  apis: ["./src/routes/*.js"], // Files with annotations
};

export default swaggerJSDoc(swaggerOptions);
