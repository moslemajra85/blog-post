# Primitive Microservices Blog Project

This project is a small learning implementation of microservices using Node.js, Express, React, and a simple event bus.

It is intentionally primitive. There is no database, no Docker, no message broker, no authentication, and no production-grade retry logic. Each service stores data in memory, so data disappears when a service restarts. That makes the project easier to understand while learning the core idea: separate services communicate through events.

## Services

| Service | Port | Responsibility |
| --- | ---: | --- |
| Client | `5173` | React UI for creating posts and comments |
| Posts service | `4000` | Stores posts and emits `PostCreated` events |
| Comments service | `4001` | Stores comments and emits `CommentCreated` events |
| Event bus | `4005` | Receives events and broadcasts them to backend services |

## Project Structure

```txt
blog-post/
  client/       React frontend
  posts/        Posts microservice
  comments/     Comments microservice
  event-bus/    Primitive event bus
```

## Architecture

```mermaid
flowchart LR
  browser["Browser / React client"]
  posts["Posts service<br/>localhost:4000"]
  comments["Comments service<br/>localhost:4001"]
  bus["Event bus<br/>localhost:4005"]

  browser -- "POST /posts" --> posts
  browser -- "POST /posts/:id/comments" --> comments
  browser -- "GET /posts" --> posts
  browser -- "GET /posts/:id/comments" --> comments

  posts -- "PostCreated event" --> bus
  comments -- "CommentCreated event" --> bus

  bus -- "broadcast event" --> posts
  bus -- "broadcast event" --> comments
```

The client calls the services directly. The services do not call each other directly. Instead, when something important happens, a service sends an event to the event bus.

The event bus then sends that event to every service it knows about. Each service receives every event and can decide whether it cares about that event.

In the current code, the posts and comments services only log received events:

```js
app.post("/events", (req, res) => {
  console.log("Event received:", req.body.type);
  res.send({ status: "ok" });
});
```

That is enough to demonstrate the pattern. A later version could add a query service that listens to events and builds a combined view of posts with comments.

## Event Flow

### Creating A Post

```mermaid
sequenceDiagram
  participant Client
  participant Posts as Posts service :4000
  participant Bus as Event bus :4005
  participant Comments as Comments service :4001

  Client->>Posts: POST /posts { title }
  Posts->>Posts: Save post in memory
  Posts->>Bus: POST /events PostCreated
  Bus->>Posts: POST /events PostCreated
  Bus->>Comments: POST /events PostCreated
  Posts-->>Client: 201 Created post
```

Example request from the client to the posts service:

```json
{
  "title": "Learning microservices"
}
```

Example `PostCreated` event sent from the posts service to the event bus:

```json
{
  "type": "PostCreated",
  "data": {
    "id": "a1b2c3d4",
    "title": "Learning microservices"
  }
}
```

### Creating A Comment

```mermaid
sequenceDiagram
  participant Client
  participant Comments as Comments service :4001
  participant Bus as Event bus :4005
  participant Posts as Posts service :4000

  Client->>Comments: POST /posts/:id/comments { content }
  Comments->>Comments: Save comment in memory under post id
  Comments->>Bus: POST /events CommentCreated
  Bus->>Posts: POST /events CommentCreated
  Bus->>Comments: POST /events CommentCreated
  Comments-->>Client: 201 Comments for that post
```

Example request from the client to the comments service:

```json
{
  "content": "This helped me understand events."
}
```

Example `CommentCreated` event sent from the comments service to the event bus:

```json
{
  "type": "CommentCreated",
  "data": {
    "id": "e5f6a7b8",
    "postId": "a1b2c3d4",
    "content": "This helped me understand events."
  }
}
```

## How The Event Bus Works

The event bus exposes one endpoint:

```txt
POST http://localhost:4005/events
```

Every service sends events to that endpoint.

The event bus takes the request body and forwards the same event to the services:

```js
axios.post("http://localhost:4000/events", event);
axios.post("http://localhost:4001/events", event);
```

That means the event bus broadcasts events. It does not know which service is interested. It sends the event to all registered services and lets each service decide what to do.

```mermaid
flowchart TD
  event["Incoming event"]
  bus["Event bus"]
  posts["POST localhost:4000/events"]
  comments["POST localhost:4001/events"]

  event --> bus
  bus --> posts
  bus --> comments
```

## How To Run

Open four terminals from the project root.

Terminal 1:

```bash
cd event-bus
npm install
npm start
```

Terminal 2:

```bash
cd posts
npm install
npm start
```

Terminal 3:

```bash
cd comments
npm install
npm start
```

Terminal 4:

```bash
cd client
npm install
npm run dev
```

Then open the URL printed by Vite, usually:

```txt
http://localhost:5173
```

## API Reference

### Posts Service

Base URL:

```txt
http://localhost:4000
```

Endpoints:

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/posts` | Returns all posts |
| `POST` | `/posts` | Creates a post and emits `PostCreated` |
| `POST` | `/events` | Receives broadcast events from the event bus |

Example response from `GET /posts`:

```json
{
  "a1b2c3d4": {
    "id": "a1b2c3d4",
    "title": "Learning microservices"
  }
}
```

### Comments Service

Base URL:

```txt
http://localhost:4001
```

Endpoints:

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/posts/:id/comments` | Returns comments for one post |
| `POST` | `/posts/:id/comments` | Creates a comment and emits `CommentCreated` |
| `POST` | `/events` | Receives broadcast events from the event bus |

Example response from `GET /posts/a1b2c3d4/comments`:

```json
[
  {
    "id": "e5f6a7b8",
    "content": "This helped me understand events."
  }
]
```

### Event Bus

Base URL:

```txt
http://localhost:4005
```

Endpoints:

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/events` | Receives an event and broadcasts it to services |

## Manual Testing With curl

Create a post:

```bash
curl -X POST http://localhost:4000/posts \
  -H "Content-Type: application/json" \
  -d '{"title":"Learning microservices"}'
```

Get posts:

```bash
curl http://localhost:4000/posts
```

Create a comment for a post:

```bash
curl -X POST http://localhost:4001/posts/a1b2c3d4/comments \
  -H "Content-Type: application/json" \
  -d '{"content":"This helped me understand events."}'
```

Replace `a1b2c3d4` with a real post id returned by the posts service.

## Important Learning Points

Microservices own their own data. The posts service stores posts. The comments service stores comments.

Services communicate through events. A service emits an event when something meaningful happens.

The event bus decouples services. The posts service does not need to know how the comments service works.

Broadcasting is simple but limited. Every service receives every event, even if it does not care about that event.

This project uses in-memory data. It is good for learning, but not for production.

There is no event history. If a service is down when an event is broadcast, it misses that event.

There is no retry handling. The event bus fires requests with Axios but does not wait for or recover from failures.

## Suggested Next Learning Steps

1. Add a query service that stores a combined view of posts and comments.
2. Add event handling logic so services react differently to `PostCreated` and `CommentCreated`.
3. Store events in the event bus so new services can replay old events.
4. Add Docker Compose so all services can start together.
5. Replace the primitive event bus with a real broker such as NATS, RabbitMQ, or Kafka.
