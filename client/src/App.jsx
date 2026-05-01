import axios from 'axios'
import { useEffect, useState } from 'react'
import PostCreate from './components/PostCreate.jsx'
import PostList from './components/PostList.jsx'

const POSTS_SERVICE_URL = 'http://localhost:4000/posts'
const COMMENTS_SERVICE_URL = 'http://localhost:4001/posts'

const App = () => {
  const [posts, setPosts] = useState([])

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

  const handleCreatePost = async (title) => {
    const { data } = await axios.post(POSTS_SERVICE_URL, { title })

    setPosts((currentPosts) => [{ ...data, comments: [] }, ...currentPosts])
  }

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

  return (
    <main className="app-shell">
      <header className="app-header">
        <h1>Blog Posts</h1>
        <p>Create posts and add comments under each post.</p>
      </header>
      <div className="content-grid">
        <PostCreate onCreatePost={handleCreatePost} />
        <PostList posts={posts} onCreateComment={handleCreateComment} />
      </div>
    </main>
  )
}

export default App


