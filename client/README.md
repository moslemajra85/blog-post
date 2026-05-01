# Blog Posts React App

This app is a small blog page.

You can:

- create a post
- see all posts
- add comments to a post
- see the comments that belong to each post

Think of it like a classroom notice board:

- A post is a paper pinned on the board.
- A comment is a small note stuck under one paper.
- Each post has its own comments.

## The Services

The React app talks to two backend services:

```txt
Posts service:    http://localhost:4000/posts
Comments service: http://localhost:4001/posts/:id/comments
```

The posts service stores posts.

The comments service stores comments for each post.

The client does not send events to the event bus directly. It sends normal HTTP requests to the posts and comments services. Those services emit events after they change their own data.

```mermaid
flowchart LR
  client["React client"]
  posts["Posts service :4000"]
  comments["Comments service :4001"]
  bus["Event bus :4005"]

  client -- "Create post" --> posts
  client -- "Create comment" --> comments
  posts -- "PostCreated" --> bus
  comments -- "CommentCreated" --> bus
```

For example, if a post has the id `abc123`, then its comments live here:

```txt
http://localhost:4001/posts/abc123/comments
```

## Run The Client

Start the backend services first:

```txt
event-bus  -> localhost:4005
posts      -> localhost:4000
comments   -> localhost:4001
```

Then run the client:

```bash
npm install
npm run dev
```

Open the Vite URL, usually:

```txt
http://localhost:5173
```

## Component Tree

This is the React component tree:

```txt
main.jsx
  App
    PostCreate
    PostList
      CommentCreate
      CommentList
```

That means:

- `main.jsx` starts the React app.
- `App` is the boss component.
- `PostCreate` is the form for creating posts.
- `PostList` shows all posts.
- Each post inside `PostList` gets:
  - `CommentCreate`, the form for adding a comment
  - `CommentList`, the list of comments for that post

Here is the same tree as a real diagram:

```mermaid
graph TD
  main["main.jsx"]
  app["App"]
  postCreate["PostCreate"]
  postList["PostList"]
  commentCreate["CommentCreate"]
  commentList["CommentList"]

  main --> app
  app --> postCreate
  app --> postList
  postList --> commentCreate
  postList --> commentList
```

## Why This Component Architecture

The app is split into small components because each component has one clear job.

`App` keeps the main data.

`PostCreate` only cares about typing and submitting a post title.

`PostList` only cares about showing posts.

`CommentCreate` only cares about typing and submitting one comment.

`CommentList` only cares about showing comments.

This is easier than putting all the code in one big file. It is like cleaning your room by using separate boxes:

- one box for toys
- one box for books
- one box for clothes

Each box has a job. Each component has a job too.

## State

State is data that React remembers.

When state changes, React updates the screen.

In this app, the most important state is in `App.jsx`:

```js
const [posts, setPosts] = useState([])
```

This means:

- `posts` is the current list of posts
- `setPosts` is the function used to change the list
- `useState([])` starts the list as an empty array

At the beginning, there are no posts in React memory:

```js
[]
```

After loading posts and comments, it may look like this:

```js
[
  {
    id: 'post1',
    title: 'My first post',
    comments: [
      { id: 'comment1', content: 'Nice post!' }
    ]
  }
]
```

`PostCreate.jsx` also has state:

```js
const [title, setTitle] = useState('')
```

That state remembers what the user typed into the post input.

`CommentCreate.jsx` also has state:

```js
const [content, setContent] = useState('')
```

That state remembers what the user typed into the comment input.

## Props

Props are data or functions passed from a parent component to a child component.

Imagine a parent giving instructions to a child:

```txt
Parent: Here is the data.
Parent: Here is a function you can call when something happens.
Child: I will use them.
```

In this app, `App` passes props down to other components.

```jsx
<PostCreate onCreatePost={handleCreatePost} />
```

Here, `App` gives `PostCreate` a function called `onCreatePost`.

When the user submits the post form, `PostCreate` calls that function.

```jsx
<PostList posts={posts} onCreateComment={handleCreateComment} />
```

Here, `App` gives `PostList`:

- `posts`, the list of posts to show
- `onCreateComment`, the function used to create a comment

Inside `PostList`, each post passes props to comment components:

```jsx
<CommentCreate
  postId={post.id}
  onCreateComment={onCreateComment}
/>
```

`CommentCreate` gets:

- `postId`, so it knows which post the comment belongs to
- `onCreateComment`, so it can ask `App` to create the comment

```jsx
<CommentList comments={post.comments} />
```

`CommentList` gets the comments for only one post.

## Data Flow

Data mostly flows down.

```txt
App
  posts data goes down to PostList
    one post's comments go down to CommentList
```

Events flow up.

```txt
PostCreate tells App: create a post
CommentCreate tells App: create a comment for this post
```

So the rule is:

```txt
Data goes down.
Actions go up.
```

This is a normal React pattern.

## Data Flow Diagram

Here is the same idea as a real diagram.

```mermaid
flowchart TD
  app["App"]
  postsState["posts state"]
  postCreate["PostCreate"]
  postList["PostList"]
  commentCreate["CommentCreate"]
  commentList["CommentList"]

  app --> postsState
  app -- "onCreatePost prop" --> postCreate
  app -- "posts prop" --> postList
  app -- "onCreateComment prop" --> postList
  postList -- "post.id prop" --> commentCreate
  postList -- "onCreateComment prop" --> commentCreate
  postList -- "post.comments prop" --> commentList
```

The arrows going down mean data and props.

```txt
App
│
├── posts state
│   [
│     {
│       id,
│       title,
│       comments
│     }
│   ]
│
├── passes onCreatePost
│   ↓
│   PostCreate
│
└── passes posts and onCreateComment
    ↓
    PostList
    │
    ├── for each post, passes post.id and onCreateComment
    │   ↓
    │   CommentCreate
    │
    └── for each post, passes post.comments
        ↓
        CommentList
```

Here is what happens when the user creates a post.

```mermaid
sequenceDiagram
  actor User
  participant PostCreate
  participant App
  participant PostsService as Posts Service localhost:4000
  participant PostList

  User->>PostCreate: Types post title
  PostCreate->>PostCreate: Stores title in local state
  User->>PostCreate: Clicks Create
  PostCreate->>App: Calls onCreatePost(title)
  App->>PostsService: POST /posts
  PostsService-->>App: Sends new post
  App->>App: Updates posts state with setPosts
  App->>PostList: Sends new posts prop
  PostList-->>User: Shows the new post
```

```txt
User types title
    ↓
PostCreate keeps title in local state
    ↓
User clicks Create
    ↓
PostCreate calls onCreatePost(title)
    ↓
App runs handleCreatePost(title)
    ↓
App sends POST request to posts service
    ↓
Backend creates post and sends it back
    ↓
App updates posts state with setPosts
    ↓
React redraws the screen
    ↓
PostList shows the new post
```

Here is what happens when the user creates a comment.

```mermaid
sequenceDiagram
  actor User
  participant CommentCreate
  participant App
  participant CommentsService as Comments Service localhost:4001
  participant CommentList

  User->>CommentCreate: Types comment
  CommentCreate->>CommentCreate: Stores content in local state
  User->>CommentCreate: Clicks Submit
  CommentCreate->>App: Calls onCreateComment(postId, content)
  App->>CommentsService: POST /posts/:id/comments
  CommentsService-->>App: Sends comments for that post
  App->>App: Updates matching post in posts state
  App->>CommentList: Sends new comments prop
  CommentList-->>User: Shows the new comment
```

```txt
User types comment
    ↓
CommentCreate keeps content in local state
    ↓
User clicks Submit
    ↓
CommentCreate calls onCreateComment(postId, content)
    ↓
App runs handleCreateComment(postId, content)
    ↓
App sends POST request to comments service
    ↓
Backend creates comment for that post id
    ↓
Backend sends back comments for that post
    ↓
App updates only the matching post in posts state
    ↓
React redraws the screen
    ↓
CommentList shows the new comment
```

Here is the most important thing to remember.

```mermaid
flowchart TB
  app["App"]
  postList["PostList"]
  commentList["CommentList"]
  commentCreate["CommentCreate"]

  app -- "data and props go down" --> postList
  postList -- "comments prop goes down" --> commentList
  commentCreate -- "actions go up" --> postList
  postList -- "onCreateComment action goes up" --> app
```

```txt
DATA / PROPS GO DOWN

App
↓
PostList
↓
CommentList

ACTIONS GO UP

CommentCreate
↑
PostList
↑
App
```

## How The App Starts

The file `main.jsx` starts React:

```jsx
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

This means:

1. Find the HTML element with id `root`.
2. Put the React app inside it.
3. Show the `App` component.

`StrictMode` is a React helper. It checks for possible problems while developing.

## App.jsx

`App.jsx` imports tools and components:

```js
import axios from 'axios'
import { useEffect, useState } from 'react'
import PostCreate from './components/PostCreate.jsx'
import PostList from './components/PostList.jsx'
```

`axios` is used to send HTTP requests.

HTTP requests are how the browser talks to the backend services.

These constants store the service URLs:

```js
const POSTS_SERVICE_URL = 'http://localhost:4000/posts'
const COMMENTS_SERVICE_URL = 'http://localhost:4001/posts'
```

This is better than typing the full URL again and again.

## Loading Posts And Comments

This code runs when the app first appears:

```js
useEffect(() => {
  let cancelled = false

  axios.get(POSTS_SERVICE_URL).then(async ({ data }) => {
    const fetchedPosts = await Promise.all(
      Object.values(data).map(async (post) => {
        const { data: comments } = await axios.get(
          `${COMMENTS_SERVICE_URL}/${post.id}/comments`,
        )

        return {
          ...post,
          comments,
        }
      }),
    )

    if (!cancelled) {
      setPosts(fetchedPosts.reverse())
    }
  })

  return () => {
    cancelled = true
  }
}, [])
```

`useEffect` means:

```txt
React, run this code after the component shows on the screen.
```

The empty array at the end means:

```js
[]
```

Run this effect only when the app starts.

First, the app asks the posts service for all posts:

```js
axios.get(POSTS_SERVICE_URL)
```

The posts service sends back an object of posts.

Then this line turns the object into an array:

```js
Object.values(data)
```

An array is easier to use with `.map()`.

Then the app loops over every post:

```js
Object.values(data).map(async (post) => {
```

For each post, it asks the comments service:

```js
axios.get(`${COMMENTS_SERVICE_URL}/${post.id}/comments`)
```

That means:

```txt
Get the comments for this exact post id.
```

Then it makes a new post object:

```js
return {
  ...post,
  comments,
}
```

`...post` copies the old post fields, like `id` and `title`.

Then `comments` adds the comments array to that post.

So this:

```js
{
  id: 'post1',
  title: 'Hello'
}
```

becomes this:

```js
{
  id: 'post1',
  title: 'Hello',
  comments: []
}
```

## Promises

A Promise is like ordering food.

You do not get the food instantly. You wait.

The restaurant promises to give you food later.

In JavaScript, an HTTP request also takes time.

So this gives us a Promise:

```js
axios.get(POSTS_SERVICE_URL)
```

It means:

```txt
Ask the server for posts. The answer will come later.
```

There are two common ways to wait for a Promise.

The first way is `.then()`:

```js
axios.get(POSTS_SERVICE_URL).then(({ data }) => {
  console.log(data)
})
```

This means:

```txt
When the server answers, run this function.
```

The second way is `await`:

```js
const { data } = await axios.post(POSTS_SERVICE_URL, { title })
```

This means:

```txt
Wait here until the server answers, then continue.
```

You can only use `await` inside an `async` function.

That is why this function says `async`:

```js
const handleCreatePost = async (title) => {
```

## Promise.all

This app uses `Promise.all`:

```js
const fetchedPosts = await Promise.all(
  Object.values(data).map(async (post) => {
    const { data: comments } = await axios.get(
      `${COMMENTS_SERVICE_URL}/${post.id}/comments`,
    )

    return {
      ...post,
      comments,
    }
  }),
)
```

Imagine you have 5 posts.

The app needs comments for all 5 posts.

Without `Promise.all`, it might wait for post 1, then post 2, then post 3.

With `Promise.all`, it asks for all comments at almost the same time.

Then it waits until all answers are back.

So `Promise.all` means:

```txt
Start all these jobs. Tell me when every job is finished.
```

## The cancelled Variable

This code uses `cancelled`:

```js
let cancelled = false
```

Later:

```js
if (!cancelled) {
  setPosts(fetchedPosts.reverse())
}
```

And the cleanup function:

```js
return () => {
  cancelled = true
}
```

This protects the app.

If the component disappears before the request finishes, we do not want to update state anymore.

So `cancelled` means:

```txt
Only update posts if App is still on the screen.
```

## Creating A Post

This function creates a post:

```js
const handleCreatePost = async (title) => {
  const { data } = await axios.post(POSTS_SERVICE_URL, { title })

  setPosts((currentPosts) => [{ ...data, comments: [] }, ...currentPosts])
}
```

Step by step:

1. The user types a title in `PostCreate`.
2. The user clicks `Create`.
3. `PostCreate` calls `onCreatePost(trimmedTitle)`.
4. `onCreatePost` is really `handleCreatePost` from `App`.
5. `App` sends a POST request to the posts service.
6. The posts service creates a post and sends it back.
7. `App` adds the new post to the top of the posts state.

This line sends the new post to the backend:

```js
axios.post(POSTS_SERVICE_URL, { title })
```

`POST` means:

```txt
Create something new.
```

This line updates React state:

```js
setPosts((currentPosts) => [{ ...data, comments: [] }, ...currentPosts])
```

It means:

```txt
Take the new post, give it an empty comments array, and put it before the old posts.
```

## Creating A Comment

This function creates a comment:

```js
const handleCreateComment = async (postId, content) => {
  const { data } = await axios.post(
    `${COMMENTS_SERVICE_URL}/${postId}/comments`,
    { content },
  )

  setPosts((currentPosts) =>
    currentPosts.map((post) => {
      if (post.id !== postId) {
        return post
      }

      return {
        ...post,
        comments: data,
      }
    }),
  )
}
```

Step by step:

1. The user types a comment inside one post card.
2. The user clicks `Submit`.
3. `CommentCreate` calls `onCreateComment(postId, trimmedContent)`.
4. `onCreateComment` is really `handleCreateComment` from `App`.
5. `App` sends a POST request to the comments service.
6. The comments service creates the comment for that post id.
7. The comments service sends back the full comment list for that post.
8. `App` updates only the post that matches `postId`.

This line sends the comment:

```js
axios.post(`${COMMENTS_SERVICE_URL}/${postId}/comments`, { content })
```

If `postId` is `abc123`, the URL becomes:

```txt
http://localhost:4001/posts/abc123/comments
```

This part finds the correct post:

```js
if (post.id !== postId) {
  return post
}
```

It means:

```txt
If this is not the post we want, leave it alone.
```

This part updates the correct post:

```js
return {
  ...post,
  comments: data,
}
```

It means:

```txt
Keep the old post data, but replace comments with the new comments from the server.
```

## PostCreate.jsx

`PostCreate` is the form for creating posts.

It receives this prop:

```js
const PostCreate = ({ onCreatePost }) => {
```

`onCreatePost` is a function from `App`.

This state remembers the input:

```js
const [title, setTitle] = useState('')
```

When the user types, this runs:

```jsx
onChange={(event) => setTitle(event.target.value)}
```

`event.target.value` is the text inside the input.

When the form is submitted, this runs:

```js
const handleSubmit = (event) => {
  event.preventDefault()

  const trimmedTitle = title.trim()
  if (!trimmedTitle) {
    return
  }

  onCreatePost(trimmedTitle)
  setTitle('')
}
```

`event.preventDefault()` stops the browser from refreshing the page.

`title.trim()` removes extra spaces from the beginning and end.

If the title is empty, the function stops:

```js
if (!trimmedTitle) {
  return
}
```

If the title is good:

```js
onCreatePost(trimmedTitle)
```

That tells `App` to create the post.

Then:

```js
setTitle('')
```

This clears the input.

## PostList.jsx

`PostList` receives:

```js
const PostList = ({ posts, onCreateComment }) => {
```

It gets:

- `posts`, the array of posts from `App`
- `onCreateComment`, the comment creation function from `App`

If there are no posts, it shows:

```jsx
<p className="empty-state">Create a post to see it here.</p>
```

If there are posts, it loops over them:

```jsx
{posts.map((post) => (
  <article className="post-card" key={post.id}>
```

`.map()` means:

```txt
For every post in the array, create one post card.
```

`key={post.id}` helps React know which card is which.

Inside each post card, it shows:

- the post title
- the number of comments
- the comment form
- the comment list

## CommentCreate.jsx

`CommentCreate` receives:

```js
const CommentCreate = ({ postId, onCreateComment }) => {
```

It gets:

- `postId`, the id of the post this comment belongs to
- `onCreateComment`, the function from `App`

It has local state:

```js
const [content, setContent] = useState('')
```

That remembers the comment input.

When the form submits:

```js
onCreateComment(postId, trimmedContent)
```

This tells `App`:

```txt
Create this comment for this post.
```

Then it clears the input:

```js
setContent('')
```

## CommentList.jsx

`CommentList` receives:

```js
const CommentList = ({ comments }) => {
```

It gets an array of comments for one post.

If the array is empty, it shows:

```jsx
<p className="empty-state">No comments yet.</p>
```

If there are comments, it loops over them:

```jsx
{comments.map((comment) => (
  <li key={comment.id}>{comment.content}</li>
))}
```

That means:

```txt
For every comment, create one list item.
```

## The Whole Flow

When the page opens:

```txt
App starts
App asks posts service for posts
App asks comments service for comments for each post
App stores everything in posts state
React shows the posts grid
```

When creating a post:

```txt
User types in PostCreate
PostCreate stores typing in title state
User submits
PostCreate calls onCreatePost
App sends POST request to posts service
App updates posts state
React shows the new post
```

When creating a comment:

```txt
User types in CommentCreate
CommentCreate stores typing in content state
User submits
CommentCreate calls onCreateComment with postId and content
App sends POST request to comments service
App updates only that post's comments
React shows the new comment
```

## Simple Summary

`App` owns the important data.

Small components show pieces of the screen.

Props send data and functions down.

Forms call functions back up.

Axios talks to the backend.

Promises help JavaScript wait for backend answers.

When state changes, React draws the new screen.
