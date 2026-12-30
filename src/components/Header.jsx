function Header({ searchQuery, onSearch }) {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 64 64" fill="none">
              <defs>
                <linearGradient id="brand-grad" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#2563eb" />
                  <stop offset="100%" stopColor="#7c3aed" />
                </linearGradient>
              </defs>
              <rect width="64" height="64" rx="16" fill="url(#brand-grad)" />
              <path
                d="M15 22.5a3.5 3.5 0 0 1 3.5-3.5h27a3.5 3.5 0 0 1 3.5 3.5v19a3.5 3.5 0 0 1-3.5 3.5h-27a3.5 3.5 0 0 1-3.5-3.5v-19Z"
                stroke="#ffffff"
                strokeWidth="3.2"
                strokeLinejoin="round"
              />
              <path
                d="m17 21 15 12 15-12"
                stroke="#ffffff"
                strokeWidth="3.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <circle cx="46" cy="18" r="7" fill="#38bdf8" stroke="#ffffff" strokeWidth="2.5" />
            </svg>
          </span>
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
