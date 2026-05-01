import CommentCreate from './CommentCreate.jsx'
import CommentList from './CommentList.jsx'

const PostList = ({ posts, onCreateComment }) => {
  if (posts.length === 0) {
    return (
      <section className="panel" aria-labelledby="posts-heading">
        <h2 id="posts-heading">Posts</h2>
        <p className="empty-state">Create a post to see it here.</p>
      </section>
    )
  }

  return (
    <section className="panel" aria-labelledby="posts-heading">
      <h2 id="posts-heading">Posts</h2>
      <div className="post-list">
        {posts.map((post) => (
          <article className="post-card" key={post.id}>
            <header className="post-header">
              <h3>{post.title}</h3>
              <span>
                {post.comments.length}{' '}
                {post.comments.length === 1 ? 'comment' : 'comments'}
              </span>
            </header>
            <CommentCreate
              postId={post.id}
              onCreateComment={onCreateComment}
            />
            <CommentList comments={post.comments} />
          </article>
        ))}
      </div>
    </section>
  )
}

export default PostList
