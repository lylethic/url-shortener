# URL Shortener

This service exposes a simple Express-driven API for generating short links, redirecting to the original URL, and managing stored records. It relies on MongoDB for persistence, automatically generates unique short IDs via `nanoid`, and includes rate limiting plus cursor-based pagination for listing operations.

## Tech stack

- **Node.js / Express 5** – HTTP server and routing
- **MongoDB + Mongoose** – schema validation and persistence
- **nanoid** – collision-resistant short ID generation
- **cors** + **express-rate-limit** – security and abuse protection
- **dotenv** – configuration management

## Structure overview

> A small app consists of three (3) layers: Router Layer, Service Layer, and Data Access Layer (DAL). The number of layers will depend on how complex your app turns out.

- **Router Layer:** contains the app programming interface (API) routes of the app. Its only job is to return a response from the server.
- **Service Layer:** handles the business logic of the app. The data is transformed or calculated to meet the database model’s requirements before being sent to the server.
- **Data Access Layer (DAL):** has access to the database to create, delete, or edit data. It is where all the request and response from server logic is handled. This layer may include Hypertext Transfer Protocol or http requests to the server if there is no database connected directly into the app.

## Key features

1. **Create short URLs** by posting a valid HTTP/HTTPS link.
2. **Redirect** clients to the original destination while incrementing click counters.
3. **Paginated listing** with cursor-based navigation and field selection.
4. **Soft deletion safeguards** via validation and error handling.

## Getting started

1. Copy `.env.example` to `.env` (create one if absent) and set:
   - `PORT` – port to run the server (defaults via your hosting environment).
   - `MONGO_URI` – connection string for your MongoDB deployment.
   - `BASE_URL` – public-facing base URL used when constructing `shortUrl`.

2. Install dependencies:

   ```bash
   npm install
   ```

3. Run in development mode (auto-restarts via `nodemon`):

   ```bash
   npm run dev
   ```

4. Or start the production server:

   ```bash
   npm start
   ```

## API overview

```
| Method | Endpoint | Description |
|---|---|---|
| POST      | `/api/auth/register`  | Register a new user account. |
| POST      | `/api/auth/login`     | Authenticate a user and return login data. |
| GET       | `/api/shorten`        | List saved short URLs with cursor-based pagination. |
| POST      | `/api/shorten`        | Create a new short URL record from an original URL. |
| DELETE    | `/api/shorten/:id`    | Hard-delete a short URL record by MongoDB ID. |
| GET       | `/:shortId`           | Redirect to the original URL for a short link. |
| GET       | `/api/users`          | List users with cursor-based pagination. |
| GET       | `/api/users/by-email` | Fetch a user by email. |
| POST      | `/api/users`          | Create a new user. Requires admin role. |
| GET       | `/api/users/:id`      | Fetch a user by ID. |
| PATCH     | `/api/users/:id`      | Update a user by ID. |
| DELETE    | `/api/users/:id`      | Delete a user by ID. |
| GET       | `/api/roles`          | List roles. Requires authentication. |
| GET       | `/api/roles/:id`      | Fetch a role by ID. Requires authentication. |
| POST      | `/api/roles`          | Create a new role. Requires admin role. |
| PATCH     | `/api/roles/:id`      | Update a role by ID. Requires admin role. |
| DELETE    | `/api/roles/:id`      | Delete a role by ID. Requires admin role. |
| GET       | `/api/chat/conversations` | List the authenticated user’s conversations. |
| POST      | `/api/chat/conversations` | Start a new conversation. |
| GET       | `/api/chat/conversations/:conversationId/messages` | Fetch messages in a conversation. |
| POST      | `/api/chat/conversations/:conversationId/messages` | Send a message in a conversation. |
```

## Using swagger

> Access to the link: {BASE_URL}/{PORT}/docs
> For example: http://localhost:5000/docs

## Using Postman

### POST `/api/shorten`

- Request body: `{ "originalUrl": "https://example.com" }`
- Validation ensures the URL is HTTP/HTTPS and non-empty.
- Response includes `{ shortId, originalUrl, shortUrl }`.

### GET `/api/shorten`

- Supports query params: `limit`, `cursor`, `fields`.
- Returns `items` and pagination info (`nextCursor`, `hasNextPage`).

### GET `/api/:shortId`

- Redirects with the stored `redirectType` (default `301`) and increments `clicks`.

### DELETE `/api/shorten/:id`

- Deletes a document by MongoDB `_id`.

## Error handling

Errors are serialized through the global error handler and return JSON with `error` metadata. Rate limiting is applied globally under `/api`.

## Next steps

1. Consider adding Swagger/OpenAPI docs and a UI (e.g., `swagger-ui-express`) for interactive testing.
2. Add authentication/authorization if you want scoped access per client.
