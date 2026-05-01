# Posts Service

The posts service owns post data. It creates posts, stores them in memory, returns all posts, and emits a `PostCreated` event whenever a new post is created.

It runs on:

```txt
http://localhost:4000
```

## Responsibilities

- Store posts in memory.
- Return all posts to the client.
- Create new posts.
- Emit `PostCreated` events to the event bus.
- Receive broadcast events from the event bus.

## Data Storage

Posts are stored in a plain JavaScript object:

```js
const posts = {};
```

Example stored data:

```json
{
  "a1b2c3d4": {
    "id": "a1b2c3d4",
    "title": "Learning microservices"
  }
}
```

This data is in memory only. Restarting the service clears all posts.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/posts` | Returns all posts |
| `POST` | `/posts` | Creates a post |
| `POST` | `/events` | Receives broadcast events from the event bus |

## Create A Post

Request:

```http
POST /posts
Content-Type: application/json
```

Body:

```json
{
  "title": "Learning microservices"
}
```

Response:

```json
{
  "id": "a1b2c3d4",
  "title": "Learning microservices"
}
```

After saving the post, the service emits this event to the event bus:

```json
{
  "type": "PostCreated",
  "data": {
    "id": "a1b2c3d4",
    "title": "Learning microservices"
  }
}
```

## Event Flow

```mermaid
sequenceDiagram
  participant Client
  participant Posts as Posts service :4000
  participant Bus as Event bus :4005
  participant Comments as Comments service :4001

  Client->>Posts: POST /posts
  Posts->>Posts: Generate id and save post
  Posts->>Bus: POST /events PostCreated
  Bus->>Posts: Broadcast PostCreated
  Bus->>Comments: Broadcast PostCreated
  Posts-->>Client: 201 Created
```

## Receive Events

The posts service has this endpoint:

```txt
POST /events
```

Currently it logs every event type:

```txt
Event received: PostCreated
Event received: CommentCreated
```

This endpoint is where you would add logic if the posts service needed to react to other services.

## Run The Service

```bash
npm install
npm start
```

## Manual Test

Create a post:

```bash
curl -X POST http://localhost:4000/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"Learning microservices"}'
```

Get all posts:

```bash
curl http://localhost:4000/posts
```

## Note About The Startup Log

The service listens on port `4000`, but the current console message says:

```txt
Post Service is running on port 4001
```

The actual port is controlled by:

```js
app.listen(4000, ...)
```
