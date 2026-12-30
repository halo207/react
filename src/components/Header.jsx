function Header({ searchQuery, onSearch }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand">
          <span className="brand-mark">L</span>
          <div>
            <strong>Letters Social</strong>
            <small>Không gian chia sẻ &amp; bản đồ</small>
          </div>
        </div>
        <label className="header-search" htmlFor="header-search">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="m21 21-4.35-4.35m1.35-5.15a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0Z" />
          </svg>
          <input
            id="header-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearch(event.target.value)}
            placeholder="Tìm bài viết, tác giả..."
          />
        </label>
        <button
          className="profile-button"
          type="button"
          aria-label="Tài khoản của tôi"
        >
          <span>U</span>
          <small>Tài khoản</small>
        </button>
      </div>
    </header>
  )
}

export default Header
