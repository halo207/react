import { useState } from 'react'

function AuthDialog({ onClose, onLogin, onSignup, required = false }) {
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const isSignup = mode === 'signup'

  function handleSubmit(event) {
    event.preventDefault()
    setError('')

    if (isSignup && name.trim().length < 2) {
      setError('Tên hiển thị cần có ít nhất 2 ký tự.')
      return
    }

    if (password.length < 6) {
      setError('Mật khẩu cần có ít nhất 6 ký tự.')
      return
    }

    const result = isSignup
      ? onSignup({ name: name.trim(), email: email.trim().toLowerCase(), password })
      : onLogin({ email: email.trim().toLowerCase(), password })

    if (result === true) {
      onClose()
    } else {
      setError(result)
    }
  }

  return (
    <div
      className={`auth-backdrop${required ? ' auth-page' : ''}`}
      onMouseDown={(event) => {
        if (!required && event.target === event.currentTarget) {
          onClose()
        }
      }}
    >
      <section
        className="auth-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-title"
      >
        {!required && (
          <button
            className="auth-close"
            type="button"
            aria-label="Đóng"
            onClick={onClose}
          >
            ×
          </button>
        )}
        <span className="auth-mark" aria-hidden="true">L</span>
        <p className="auth-eyebrow">LETTERS SOCIAL MINI</p>
        <h2 id="auth-title">{isSignup ? 'Tạo tài khoản mới' : 'Chào mừng trở lại'}</h2>
        <p className="auth-subtitle">
          {isSignup
            ? 'Tham gia cộng đồng học tập của lớp.'
            : 'Đăng nhập để tiếp tục chia sẻ cùng lớp.'}
        </p>
        <div className="auth-tabs" role="tablist" aria-label="Tài khoản">
          <button
            className={!isSignup ? 'selected' : ''}
            type="button"
            role="tab"
            aria-selected={!isSignup}
            onClick={() => {
              setMode('login')
              setError('')
            }}
          >
            Đăng nhập
          </button>
          <button
            className={isSignup ? 'selected' : ''}
            type="button"
            role="tab"
            aria-selected={isSignup}
            onClick={() => {
              setMode('signup')
              setError('')
            }}
          >
            Đăng ký
          </button>
        </div>
        <form className="auth-form" onSubmit={handleSubmit}>
          {isSignup && (
            <label>
              Tên hiển thị
              <input
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder="Nguyễn Minh Anh"
                required
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="ban@email.com"
              required
            />
          </label>
          <label>
            Mật khẩu
            <input
              type="password"
              autoComplete={isSignup ? 'new-password' : 'current-password'}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              placeholder="Ít nhất 6 ký tự"
              minLength={6}
              required
            />
          </label>
          {error && <p className="auth-error" role="alert">{error}</p>}
          <button className="auth-submit" type="submit">
            {isSignup ? 'Tạo tài khoản' : 'Đăng nhập'}
          </button>
        </form>
        <p className="auth-note">
          Bản demo chỉ lưu tài khoản tạm trong bộ nhớ trang; chưa kết nối máy chủ xác thực.
        </p>
      </section>
    </div>
  )
}

export default AuthDialog
