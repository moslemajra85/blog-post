import { useState } from 'react'

const CommentCreate = ({ postId, onCreateComment }) => {
  const [content, setContent] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()

    const trimmedContent = content.trim()
    if (!trimmedContent) {
      return
    }

    onCreateComment(postId, trimmedContent)
    setContent('')
  }

  return (
    <form className="comment-form" onSubmit={handleSubmit}>
      <label htmlFor={`comment-${postId}`}>Add comment</label>
      <div className="inline-control">
        <input
          id={`comment-${postId}`}
          type="text"
          value={content}
          onChange={(event) => setContent(event.target.value)}
          placeholder="Enter a comment"
        />
        <button type="submit">Submit</button>
      </div>
    </form>
  )
}

export default CommentCreate
