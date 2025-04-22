# Use an official Node.js runtime as the base image
FROM node:22

# Set the working directory in the container
WORKDIR /usr/src/app

# Copy package.json and package-lock.json (or yarn.lock)
COPY package*.json ./

# Install dependencies and rebuild native modules
RUN npm install

# Copy the rest of the application code
COPY . .

# Expose the application port
EXPOSE ${APP_PORT}

# Command to run the application
CMD ["npm", "start"]