import { useState } from 'react'

const MAX_CONTENT_LENGTH = 250

function sanitizeText(rawText) {
  return rawText
    .replace(/<[^>]*>/g, '')
    .replace(/[ \t]+/g, ' ')
    .trim()
}

function validateForm(author, content) {
  const nextErrors = {}

  if (!author) {
    nextErrors.author = 'Vui lòng nhập tên tác giả.'
  } else if (author.length < 2) {
    nextErrors.author = 'Tên tác giả phải có ít nhất 2 ký tự.'
  }

  if (!content) {
    nextErrors.content = 'Nội dung bài viết không được để trống.'
  } else if (content.length < 5) {
    nextErrors.content = 'Nội dung bài viết cần tối thiểu 5 ký tự.'
  } else if (content.length > MAX_CONTENT_LENGTH) {
    nextErrors.content = `Nội dung không được vượt quá ${MAX_CONTENT_LENGTH} ký tự.`
  }

  return nextErrors
}

function CreatePostForm({ onAddPost, sending = false }) {
  const [author, setAuthor] = useState('')
  const [topic, setTopic] = useState('Học tập')
  const [content, setContent] = useState('')
  const [errors, setErrors] = useState({})

  async function handleSubmit(event) {
    event.preventDefault()

    const cleanAuthor = sanitizeText(author)
    const cleanContent = sanitizeText(content)
    const validationErrors = validateForm(cleanAuthor, cleanContent)

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    const submitted = await onAddPost({
      author: cleanAuthor,
      topic,
      content: cleanContent,
    })

    if (!submitted) {
      return
    }

    setAuthor('')
    setTopic('Học tập')
    setContent('')
    setErrors({})
  }

  return (
    <section className="post-form-card">
      <h2>Tạo bài viết mới</h2>
      <form onSubmit={handleSubmit} className="post-form" noValidate>
        <div className="form-group">
          <label htmlFor="author">Tên tác giả</label>
          <input
            id="author"
            type="text"
            placeholder="Nhập họ tên của bạn..."
            value={author}
            aria-invalid={Boolean(errors.author)}
            aria-describedby={errors.author ? 'author-error' : undefined}
            onChange={(event) => {
              setAuthor(event.target.value)
              if (errors.author) {
                setErrors((previousErrors) => ({
                  ...previousErrors,
                  author: '',
                }))
              }
            }}
          />
          {errors.author && (
            <small id="author-error" className="error-text">
              {errors.author}
            </small>
          )}
        </div>

        <div className="form-group">
          <label htmlFor="topic">Chủ đề</label>
          <select
            id="topic"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
          >
            <option value="Học tập">Học tập</option>
            <option value="Công nghệ">Công nghệ</option>
            <option value="Chia sẻ">Chia sẻ</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="content">
            Nội dung bài viết ({content.length}/{MAX_CONTENT_LENGTH})
          </label>
          <textarea
            id="content"
            rows="3"
            placeholder="Bạn đang nghĩ gì về buổi học hôm nay?"
            value={content}
            aria-invalid={Boolean(errors.content)}
            aria-describedby={errors.content ? 'content-error' : undefined}
            onChange={(event) => {
              setContent(event.target.value)
              if (errors.content) {
                setErrors((previousErrors) => ({
                  ...previousErrors,
                  content: '',
                }))
              }
            }}
          />
          {errors.content && (
            <small id="content-error" className="error-text">
              {errors.content}
            </small>
          )}
        </div>

        <button type="submit" disabled={sending}>
          {sending ? 'Đang gửi...' : 'Đăng bài'}
        </button>
      </form>
    </section>
  )
}

export default CreatePostForm
