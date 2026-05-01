const CommentList = ({ comments }) => {
  if (comments.length === 0) {
    return <p className="empty-state">No comments yet.</p>
  }

  return (
    <ul className="comment-list">
      {comments.map((comment) => (
        <li key={comment.id}>{comment.content}</li>
      ))}
    </ul>
  )
}

export default CommentList
