import { useState } from 'react'

function PostCard({ post, onLike }) {
  const [heartEffectId, setHeartEffectId] = useState(0)

  console.log('Render PostCard:', post.id)

  return (
    <article className="post-card">
      <div className="post-meta">
        <div>
          <strong>{post.author}</strong>
          {post.topic && <span className="topic-badge">{post.topic}</span>}
        </div>
        <time>{post.time}</time>
      </div>
      <p className="post-content">{post.content}</p>
      <div className="post-actions">
        <span>{post.likes} lượt thích</span>
        <div className="like-button-wrap">
          <button
            type="button"
            onClick={() => {
              setHeartEffectId((previousId) => previousId + 1)
              onLike(post.id)
            }}
          >
            Thích
          </button>
          {heartEffectId > 0 && (
            <span
              key={heartEffectId}
              className="heart-pop"
              aria-hidden="true"
            >
              ♥
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

export default PostCard
