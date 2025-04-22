# Stage 2 Entertainment Chat-Bot (React, JS, Express)

## Description

Develop a chatbot that recommends movies, music, or books (choose one) based on user preferences.

- Find any free API with movies, music, or books data.
- Integrate any free Language Model (AI), for example https://groq.com/
- Use the Langchain framework.
- Chat should work on sockets.
- User registration and login (with google).
- The app gets preferences from the user, sends it to AI with proper prompts, and stores context.
- When AI returns results, we check them with data API and return user proper suggestions with links.
- The app should have proper error handling and display.

## Running the app with DOCKER

```bash
# create .env file in the root of the project and define all environment variables

# run the docker containers
$ docker-compose up -d

# run migrations
$ docker-compose exec backend npm run migrate:up

# run the docker containers and rebuild images if they have changed
$ docker-compose up -d --build
```

## Running the app (without DOCKER)

### Running the server

#### Installation first time only!

```bash
# create .env file and define all environment variables

# install the dependencies
$ npm install

# run migrations
$ npm run migrate:up

# start the application
$ npm start
```

### Running the client

#### Installation first time only!

```bash
# create .env file and define all environment variables

# install the dependencies
$ npm install

# start the application
$ npm run dev
```

## Shutdown

```bash
# stop the app in the terminal where it is running
$ CTRL + C
```

## Quick Access Links

After successful setup and container startup, the services will be available at:

`🔗 API Server`: [http://localhost:3002/api/v1](http://localhost:3002/api/v1)

`🔗 Web Application`: [http://localhost:5173](http://localhost:5173)
