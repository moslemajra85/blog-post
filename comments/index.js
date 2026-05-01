const express = require("express");
const { randomBytes } = require("crypto");
const axios = require("axios");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());
const port = 4001;

const comments = {};

app.get("/posts/:id/comments", (req, res) => {
  res.send(comments[req.params.id] || []);
});

app.post("/posts/:id/comments", (req, res) => {
  const commentId = randomBytes(4).toString("hex");
  const { content } = req.body;

  const postComments = comments[req.params.id] || [];
  postComments.push({ id: commentId, content });
  comments[req.params.id] = postComments;

  // Emit event to event bus
  axios.post("http://localhost:4005/events", {
    type: "CommentCreated",
    data: {
      id: commentId,
      postId: req.params.id,
      content,
    },
  });

  res.status(201).send(postComments);
});

app.post("/events", (req, res) => {
  console.log("Event received:", req.body.type);
  res.send({ status: "ok" });
});

app.listen(port, () => {
  console.log(`Comment Service is Listening on port ${port}`);
});
