# Event Bus Service

The event bus is the simplest service in this project. It receives events from other services and broadcasts each event to every backend service that has an `/events` endpoint.

It runs on:

```txt
http://localhost:4005
```

## Why This Service Exists

Without the event bus, services would need to call each other directly.

For example, the posts service would need to know about the comments service, and the comments service would need to know about the posts service. That creates tight coupling.

With an event bus, each service only needs to know one thing:

```txt
Send events to http://localhost:4005/events
```

The event bus handles broadcasting.

## Endpoint

| Method | Path | Description |
| --- | --- | --- |
| `POST` | `/events` | Receives an event and broadcasts it |

## Broadcast Flow

```mermaid
flowchart TD
  posts["Posts service"]
  comments["Comments service"]
  bus["Event bus :4005"]
  postsEvents["Posts service /events :4000"]
  commentsEvents["Comments service /events :4001"]

  posts -- "PostCreated" --> bus
  comments -- "CommentCreated" --> bus
  bus --> postsEvents
  bus --> commentsEvents
```

## Current Broadcast Targets

The event bus currently forwards every event to:

```txt
http://localhost:4000/events
http://localhost:4001/events
```

The code:

```js
axios.post("http://localhost:4000/events", event);
axios.post("http://localhost:4001/events", event);
```

## Example Event

Any service can send this to the event bus:

```json
{
  "type": "PostCreated",
  "data": {
    "id": "a1b2c3d4",
    "title": "Learning microservices"
  }
}
```

The event bus forwards that exact JSON body to all registered service endpoints.

## Run The Service

```bash
npm install
npm start
```

## Manual Test

```bash
curl -X POST http://localhost:4005/events \
  -H "Content-Type: application/json" \
  -d '{"type":"TestEvent","data":{"message":"hello"}}'
```

If the posts and comments services are running, each one should log:

```txt
Event received: TestEvent
```

## Limitations

This event bus is useful for learning, but it is not production-ready.

It does not store events, retry failed requests, wait for broadcast requests to finish, authenticate callers, or dynamically discover services.
