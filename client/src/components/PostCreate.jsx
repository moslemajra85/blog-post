import { useState } from 'react'

const PostCreate = ({ onCreatePost }) => {
  const [title, setTitle] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()

    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      return
    }

    onCreatePost(trimmedTitle)
    setTitle('')
  }

  return (
    <section className="panel" aria-labelledby="create-post-heading">
      <h2 id="create-post-heading">Create Post</h2>
      <form className="form" onSubmit={handleSubmit}>
        <label htmlFor="post-title">Post title</label>
        <div className="inline-control">
          <input
            id="post-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Enter a post title"
          />
          <button type="submit">Create</button>
        </div>
      </form>
    </section>
  )
}

export default PostCreate
