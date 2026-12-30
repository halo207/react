function Header({ currentUser, onOpenAuth, onLogout, searchQuery, onSearch }) {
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
          aria-label={currentUser ? `Đăng xuất ${currentUser.name}` : 'Đăng nhập'}
          onClick={currentUser ? onLogout : onOpenAuth}
        >
          <span>{currentUser ? currentUser.name.charAt(0).toUpperCase() : 'U'}</span>
          <small>{currentUser ? 'Đăng xuất' : 'Đăng nhập'}</small>
        </button>
      </div>
    </header>
  )
}

export default Header
