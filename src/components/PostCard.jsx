import { useState } from 'react'

function PostCard({ post, onLike, saved, onSave }) {
  const [heartEffectId, setHeartEffectId] = useState(0)
  const [expanded, setExpanded] = useState(false)
  const isLongPost = post.content.length > 120

  console.log('Render PostCard:', post.id)

  return (
    <article className="post-card">
      <div className="post-meta">
        <div className="author-block">
          <span className="author-avatar">{post.author.charAt(0).toUpperCase()}</span>
          <div>
            <strong>{post.author}</strong>
            {post.topic && <span className="topic-badge">{post.topic}</span>}
          </div>
        </div>
        <time>{post.time}</time>
      </div>
      <p className="post-content">
        {expanded || !isLongPost
          ? post.content
          : `${post.content.slice(0, 120)}...`}
      </p>
      {isLongPost && (
        <button
          className="expand-button"
          type="button"
          onClick={() => setExpanded((isExpanded) => !isExpanded)}
        >
          {expanded ? 'Thu gọn' : 'Xem thêm'}
        </button>
      )}
      {post.location && (
        <p className="post-location">
          📍 Có vị trí đính kèm ({post.location.lat.toFixed(5)},{' '}
          {post.location.lng.toFixed(5)})
        </p>
      )}
      <div className="post-actions">
        <span>{post.likes} lượt thích</span>
        <div className="post-action-buttons">
          <div className="like-button-wrap">
            <button
              className={post.liked ? 'liked-button' : ''}
              type="button"
              onClick={() => {
                if (!post.liked) {
                  setHeartEffectId((previousId) => previousId + 1)
                }
                onLike(post.id)
              }}
            >
              {post.liked ? '❤️ Đã thích' : '♡ Thích'} ({post.likes})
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
          <button
            className={`save-button${saved ? ' is-saved' : ''}`}
            type="button"
            aria-label={saved ? 'Bỏ lưu bài viết' : 'Lưu bài viết'}
            aria-pressed={saved}
            onClick={() => onSave(post.id)}
          >
            {saved ? '▣ Đã lưu' : '♧ Lưu'}
          </button>
        </div>
      </div>
    </article>
  )
}

export default PostCard
