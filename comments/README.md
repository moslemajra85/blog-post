# Comments Service

The comments service owns comment data. It stores comments by post id, returns comments for one post, and emits a `CommentCreated` event whenever a new comment is created.

It runs on:

```txt
http://localhost:4001
```

## Responsibilities

- Store comments in memory.
- Return comments for a specific post.
- Create comments under a post id.
- Emit `CommentCreated` events to the event bus.
- Receive broadcast events from the event bus.

## Data Storage

Comments are stored in a plain JavaScript object keyed by post id:

```js
const comments = {};
```

Example stored data:

```json
{
  "a1b2c3d4": [
    {
      "id": "e5f6a7b8",
      "content": "This helped me understand events."
    }
  ]
}
```

This data is in memory only. Restarting the service clears all comments.

## Endpoints

| Method | Path | Description |
| --- | --- | --- |
| `GET` | `/posts/:id/comments` | Returns comments for one post |
| `POST` | `/posts/:id/comments` | Creates a comment for one post |
| `POST` | `/events` | Receives broadcast events from the event bus |

## Create A Comment

Request:

```http
POST /posts/a1b2c3d4/comments
Content-Type: application/json
```

Body:

```json
{
  "content": "This helped me understand events."
}
```

Response:

```json
[
  {
    "id": "e5f6a7b8",
    "content": "This helped me understand events."
  }
]
```

After saving the comment, the service emits this event to the event bus:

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

## Event Flow

```mermaid
sequenceDiagram
  participant Client
  participant Comments as Comments service :4001
  participant Bus as Event bus :4005
  participant Posts as Posts service :4000

  Client->>Comments: POST /posts/:id/comments
  Comments->>Comments: Generate id and save comment
  Comments->>Bus: POST /events CommentCreated
  Bus->>Posts: Broadcast CommentCreated
  Bus->>Comments: Broadcast CommentCreated
  Comments-->>Client: 201 Comments for post
```

## Receive Events

The comments service has this endpoint:

```txt
POST /events
```

Currently it logs every event type:

```txt
Event received: PostCreated
Event received: CommentCreated
```

This endpoint is where you would add logic if the comments service needed to react to other services.

For example, a future version might listen for `PostCreated` and prepare an empty comment list for that post.

## Run The Service

```bash
npm install
npm start
```

## Manual Test

Get comments for a post:

```bash
curl http://localhost:4001/posts/a1b2c3d4/comments
```

Create a comment:

```bash
curl -X POST http://localhost:4001/posts/a1b2c3d4/comments \
  -H "Content-Type: application/json" \
  -d '{"content":"This helped me understand events."}'
```

Replace `a1b2c3d4` with a real post id returned by the posts service.
