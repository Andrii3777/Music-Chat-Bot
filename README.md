# Stage 2 Entertainment Chat-Bot (React, JS, Express)

## Description

A chatbot that recommends music (tracks, albums, artists, or playlists) based on user preferences by integrating:

- Groq AI language model (LLM)
- Spotify Web API
- Real-time chat using WebSockets
- User authentication with JWT and Google OAuth

## Key Features

### User Management:

- Register new users with email/password or Google OAuth
- JWT authentication with access/refresh tokens
- Secure token storage and rotation

### Chat Functionality:

- Persistent chat history
- Context-aware conversations
- Real-time messaging via WebSockets

### Music Recommendations:

- AI-powered music discovery
- Integration with Spotify API
- Personalized recommendations based on:
  - User preferences
  - Chat context
  - Music trends

### Technologies Used

#### Backend:

- Node.js
- Express.js
- PostgreSQL
- Socket.io
- Groq AI API
- Spotify Web API
- JWT authentication
- Swagger documentation

#### Frontend:

- React
- Vite
- Socket.io client

## Environment Variables

### Server Configuration (`server/.env`)

#### Server Configuration

- `APP_PORT` - Port for Express server
- `API_BASE_PATH` - Base path for API endpoints
- `CLIENT_URL` - Frontend URL for CORS

#### JWT Configuration

- `JWT_ACCESS_SECRET` - Secret for access tokens
- `JWT_REFRESH_SECRET` - Secret for refresh tokens
- `ACCESS_TOKEN_AGE_SECONDS` - Access token TTL
- `REFRESH_TOKEN_AGE_SECONDS` - Refresh token TTL

#### Database Configuration

- `DATABASE_URL` - Full PostgreSQL connection URL
- `POSTGRES_HOST` - Database host
- `POSTGRES_PORT` - Database port
- `POSTGRES_USER` - Database user
- `POSTGRES_PASSWORD` - Database password
- `POSTGRES_DATABASE` - Database name

#### OAuth Configuration

- `GOOGLE_CLIENT_ID` - Google OAuth client ID
- `GOOGLE_CLIENT_SECRET` - Google OAuth client secret
- `GOOGLE_CALLBACK_URL` - Google OAuth callback URL

#### API Keys

- `GROQ_API_KEY` - Groq AI API key
- `SPOTIFY_CLIENT_ID` - Spotify API client ID
- `SPOTIFY_CLIENT_SECRET` - Spotify API client secret

### Client Configuration (`client/.env`)

- `VITE_BASE_URL` - Backend base URL
- `VITE_BASE_PATH` - API base path

## Database

This section provides an overview of the database structure, including the tables, fields, and relationships.

### Tables

#### 1. `users`

Stores user account information.

| Field               | Type         | Constraints               | Description                            |
| ------------------- | ------------ | ------------------------- | -------------------------------------- |
| `id`                | SERIAL       | PRIMARY KEY               | Unique user identifier                 |
| `email`             | VARCHAR(255) | NOT NULL, UNIQUE          | User's email address                   |
| `password_hash`     | TEXT         |                           | Hashed password (null for Google auth) |
| `registration_date` | TIMESTAMP    | DEFAULT CURRENT_TIMESTAMP | Account creation timestamp             |

#### 2. `refresh_tokens`

Stores refresh tokens for JWT rotation.

| Field           | Type      | Constraints                                      | Description              |
| --------------- | --------- | ------------------------------------------------ | ------------------------ |
| `id`            | SERIAL    | PRIMARY KEY                                      | Unique token identifier  |
| `user_id`       | INT       | NOT NULL, REFERENCES users(id) ON DELETE CASCADE | Associated user ID       |
| `refresh_token` | TEXT      | NOT NULL, UNIQUE                                 | JWT refresh token        |
| `created_at`    | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP                        | Token creation timestamp |

#### 3. `chats`

Stores chat sessions.

| Field        | Type      | Constraints                                      | Description             |
| ------------ | --------- | ------------------------------------------------ | ----------------------- |
| `id`         | SERIAL    | PRIMARY KEY                                      | Unique chat identifier  |
| `user_id`    | INT       | NOT NULL, REFERENCES users(id) ON DELETE CASCADE | Associated user ID      |
| `created_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP                        | Chat creation timestamp |
| `updated_at` | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP                        | Last activity timestamp |

#### 4. `messages`

Stores chat messages and AI responses.

| Field          | Type      | Constraints                                      | Description                   |
| -------------- | --------- | ------------------------------------------------ | ----------------------------- |
| `id`           | SERIAL    | PRIMARY KEY                                      | Unique message identifier     |
| `chat_id`      | INT       | NOT NULL, REFERENCES chats(id) ON DELETE CASCADE | Associated chat ID            |
| `user_message` | TEXT      |                                                  | User's message text           |
| `bot_message`  | JSONB     |                                                  | AI response (structured data) |
| `context`      | TEXT      |                                                  | Conversation context          |
| `created_at`   | TIMESTAMP | DEFAULT CURRENT_TIMESTAMP                        | Message timestamp             |

## API Endpoints

### 1. Signup

**Endpoint:**
POST `api/v1/auth/signup`

- Creates a new user account.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Responses:**

- **201 Created:**
  ```json
  {
    "ok": true,
    "code": 201,
    "message": "User signed up successfully",
    "data": {
      "userId": "64aab4e8c932f129f8d1f0d0"
    }
  }
  ```
- **400 Bad Request:**
  ```json
  {
    "ok": false,
    "code": 400,
    "message": "That email is already in use",
    "data": null
  }
  ```

### 2. Login

**Endpoint:**
POST `api/v1/auth/login`

- Logs in a user by verifying their credentials and generating JWT tokens.

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePassword123"
}
```

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "User logged in successfully",
    "data": {
      "userId": "64aab4e8c932f129f8d1f0d0"
    }
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Email or password is incorrect",
    "data": null
  }
  ```

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Password is incorrect",
    "data": null
  }
  ```

### 3. Logout

**Endpoint:**
GET `api/v1/auth/logout`

- Logs out a user by deleting their refresh token from the database and clears authentication cookies..

**Responses:**

**200 OK:**

```json
{
  "ok": true,
  "code": 200,
  "message": "User logged out successfully",
  "data": null
}
```

**401 Unauthorized:**

```json
{
  "ok": false,
  "code": 401,
  "message": "No refresh token provided",
  "data": null
}
```

### 4. Refresh Token

**Endpoint:**
GET `api/v1/auth/refresh`

- Generates new access and refresh tokens using the provided refresh token stored in cookies.

**Request Cookies:**

`refreshToken`: The refresh token stored in an HTTP-only cookie.

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "Tokens refreshed successfully",
    "data": {
      "userId": "64aab4e8c932f129f8d1f0d0"
    }
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "No refresh token provided",
    "data": null
  }
  ```

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Invalid refresh token",
    "data": null
  }
  ```

### 5. Verify Authentication

GET `api/v1/auth/verify`

- Checks if user is authenticated (requires valid access token).

**Request Cookies:**

`accessToken`: The access token stored in an HTTP-only cookie.

**Responses:**

- **200 OK:**

  ```json
  {
    "ok": true,
    "code": 200,
    "message": "User is authenticated",
    "data": {
      "userId": "64aab4e8c932f129f8d1f0d0"
    }
  }
  ```

- **401 Unauthorized:**

  ```json
  {
    "ok": false,
    "code": 401,
    "message": "Unauthorized. No token is found",
    "data": null
  }
  ```

### 6. Google OAuth

GET `/api/v1/auth/google/url`

- Returns Google OAuth URL for client-side redirection.

**Responses:**

- **200 OK:**

  ```json
  {
    "url": "https://accounts.google.com/o/oauth2/v2/auth?client_id=..."
  }
  ```

### 6. Google OAuth

GET `/api/v1/auth/google/callback`

- Google OAuth callback endpoint (handled automatically by the server).

`Note`: This endpoint is used internally by the OAuth flow and typically shouldn't be called directly by the client.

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

## Real-Time Communication with Socket.IO

### Server-Side Socket Events

#### Authentication Middleware

- Validates access token from cookies before establishing connection
- Sets `socket.user` with user data if authenticated

#### Connection Events

- `connection` - Triggered when client connects
  - Initializes/retrieves user's chat
  - Loads and sends chat history
  - Emits user data to client

#### Server Event Handlers

- `message` - Handles incoming user messages
  - Validates message length (max ${MAX_MESSAGE_LENGTH} chars)
  - Processes message through Groq AI
  - Gets music recommendations from Spotify
  - Saves conversation context
  - Stores messages in database
  - Sends formatted response back to client

#### Server Emitted Events

- `chatHistory` - Sends complete chat history to newly connected client

  ```js
  {
    text: string,
    sender: string,
    timestamp: string,
    isUser: boolean,
    type?: MusicRequestType,
    items?: SpotifyItem[]
  }
  ```

- `userData` - Sends authenticated user's email

  ```js
  {
    email: string;
  }
  ```

- `response` - Sends bot response to user message

  ```js
  {
      text: string,
      sender: "MusicBot",
      timestamp: string,
      isUser: false,
      type?: MusicRequestType,
      items?: SpotifyItem[]
  }
  ```

### Client-Side Socket Events

Connection Setup

```js
const socket = io(BASE_URL, {
  withCredentials: true,
});
```

Client Event Listeners

- `connect_error` - Handles connection failures

- `userData` - Receives authenticated user data

- `chatHistory` - Receives initial chat history

- `response` - Receives bot responses

Client Emitted Events

- `message` - Sends user message to server

```js
{
  text: string;
}
```

##### Music Recommendation Types

The bot supports 4 types of music recommendations:

1. `TRACKS` - Individual songs

2. `ALBUMS` - Music albums

3. `ARTISTS` - Musical artists

4. `PLAYLISTS` - Curated playlists

##### Error Handling

- Invalid messages trigger error responses

- Failed recommendations provide fallback messages

- Authentication errors disconnect socket

##### Flow Example

- Client connects and receives userData + chatHistory

- User sends message via message event

- Server processes and responds via response event

- Conversation continues with context maintained

## Running the app (without DOCKER)

### Running the server

#### Installation first time only!

```bash
# create .env file (use .env.example in the server folder) and define all environment variables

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
# create .env file (use .env.example in the client folder) and define all environment variables

# install the dependencies
$ npm install

# start the application
$ npm run dev
```

## Running the app with DOCKER

```bash
# create .env file in the root of the project (use .env.example in the root of the project) and define all environment variables

# run the docker containers
$ docker-compose up -d

# run migrations
$ docker-compose exec backend npm run migrate:up

# run the docker containers and rebuild images if they have changed
$ docker-compose up -d --build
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
