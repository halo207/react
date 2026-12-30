import { useEffect, useState } from 'react'
import './App.css'
import AuthDialog from './components/AuthDialog'
import CreatePostForm from './components/CreatePostForm'
import Footer from './components/Footer'
import Header from './components/Header'
import MapView from './components/MapView'
import NewsFeed from './components/NewsFeed'
import { initialPosts } from './data/posts'
import { getPosts, sendPost } from './services/postService'

function getInitials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    return `${parts[parts.length - 2][0]}${parts[parts.length - 1][0]}`.toUpperCase()
  }
  return (parts[0]?.slice(0, 2) || 'U').toUpperCase()
}

function App() {
  const [posts, setPosts] = useState(initialPosts)
  const [showFeed, setShowFeed] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [activeNav, setActiveNav] = useState('feed')
  const [selectedTopic, setSelectedTopic] = useState('Tất cả')
  const [likedOnly, setLikedOnly] = useState(false)
  const [savedOnly, setSavedOnly] = useState(false)
  const [savedPostIds, setSavedPostIds] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  const [currentUser, setCurrentUser] = useState(null)
  const [accounts, setAccounts] = useState([])
  const [showAuth, setShowAuth] = useState(false)
  const [loading, setLoading] = useState(true)
  const [reloadLoading, setReloadLoading] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)
  const [sendError, setSendError] = useState('')
  const [showMap, setShowMap] = useState(false)
  const [selectedLocation, setSelectedLocation] = useState(null)
  const [attachLocation, setAttachLocation] = useState(false)

  async function handleAddPost(newPostData) {
    try {
      setSending(true)
      setSendError('')
      await sendPost(newPostData)

      const time = new Date().toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
      })
      const newPost = {
        id: `local-${Date.now()}`,
        ...newPostData,
        ...(attachLocation && selectedLocation
          ? { location: selectedLocation }
          : {}),
        time,
        likes: 0,
        liked: false,
        comments: [],
      }

      setPosts((previousPosts) => [newPost, ...previousPosts])
      setShowFeed(true)
      setSelectedTopic('Tất cả')
      setLikedOnly(false)
      setSavedOnly(false)
      setSearchQuery('')
      setAttachLocation(false)
      return true
    } catch (err) {
      setSendError(err.message)
      return false
    } finally {
      setSending(false)
    }
  }

  function handleLike(id) {
    setPosts((previousPosts) =>
      previousPosts.map((post) =>
        post.id === id
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1),
            }
          : post,
      ),
    )
  }

  function handleSave(id) {
    setSavedPostIds((previousIds) =>
      previousIds.includes(id)
        ? previousIds.filter((savedId) => savedId !== id)
        : [...previousIds, id],
    )
  }

  function resetFilters() {
    setSelectedTopic('Tất cả')
    setLikedOnly(false)
    setSavedOnly(false)
    setSearchQuery('')
  }

  function handleLogin({ email, password }) {
    const account = accounts.find(
      (item) => item.email === email && item.password === password,
    )

    if (!account) {
      return 'Email hoặc mật khẩu chưa đúng. Tài khoản demo chỉ tồn tại trong phiên này.'
    }

    setCurrentUser({ name: account.name, email: account.email })
    return true
  }

  function handleSignup({ name, email, password }) {
    if (accounts.some((account) => account.email === email)) {
      return 'Email này đã được đăng ký trong phiên hiện tại.'
    }

    const account = { name, email, password }
    setAccounts((previousAccounts) => [...previousAccounts, account])
    setCurrentUser({ name, email })
    return true
  }

  function handleLogout() {
    setCurrentUser(null)
    setShowAuth(false)
  }

  const normalizedQuery = searchQuery.trim().toLocaleLowerCase('vi')
  const filteredPosts = posts.filter((post) => {
    const matchesTopic =
      selectedTopic === 'Tất cả' || post.topic === selectedTopic
    const matchesLiked = !likedOnly || post.liked
    const matchesSaved = !savedOnly || savedPostIds.includes(post.id)
    const searchText =
      `${post.author} ${post.topic} ${post.content}`.toLocaleLowerCase('vi')

    return (
      matchesTopic &&
      matchesLiked &&
      matchesSaved &&
      searchText.includes(normalizedQuery)
    )
  })
  const hasActiveFilter =
    selectedTopic !== 'Tất cả' || likedOnly || savedOnly || searchQuery
  const featuredPosts = [...posts]
    .sort((first, second) => second.likes - first.likes)
    .slice(0, 3)
  const topicOptions = [
    { label: 'React', topic: 'Công nghệ' },
    { label: 'JavaScript', topic: 'Công nghệ' },
    { label: 'UI/UX', topic: 'Công nghệ' },
    { label: 'Chia sẻ học tập', topic: 'Học tập' },
    { label: 'Học tập', topic: 'Học tập' },
    { label: 'Công nghệ', topic: 'Công nghệ' },
    { label: 'Chia sẻ', topic: 'Chia sẻ' },
  ]

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`
  }, [posts.length])

  useEffect(() => {
    const controller = new AbortController()

    async function loadPosts() {
      try {
        setLoading(true)
        setError('')
        const apiPosts = await getPosts(controller.signal)
        setPosts((previousPosts) => [
          ...previousPosts.filter((post) => !String(post.id).startsWith('api-')),
          ...apiPosts,
        ])
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message)
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false)
        }
      }
    }

    loadPosts()
    return () => controller.abort()
  }, [])

  async function reloadPosts() {
    try {
      setReloadLoading(true)
      setError('')
      const apiPosts = await getPosts()
      setPosts((previousPosts) => [
        ...previousPosts.filter((post) => !String(post.id).startsWith('api-')),
        ...apiPosts,
      ])
    } catch (err) {
      setError(err.message)
    } finally {
      setReloadLoading(false)
    }
  }

  const apiPostCount = posts.filter((post) =>
    String(post.id).startsWith('api-'),
  ).length

  if (!currentUser) {
    return (
      <AuthDialog
        required
        onClose={() => {}}
        onLogin={handleLogin}
        onSignup={handleSignup}
      />
    )
  }

  return (
    <>
      <Header
        currentUser={currentUser}
        onOpenAuth={() => setShowAuth(true)}
        onLogout={handleLogout}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
      />
      <main className="social-layout">
        <aside className="left-sidebar">
          <nav className="quick-links" aria-label="Điều hướng chính">
            <button
              className={activeNav === 'feed' && !savedOnly ? 'active' : ''}
              type="button"
              onClick={() => {
                setActiveNav('feed')
                setSavedOnly(false)
                setShowFeed(true)
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5.5v-6h-5v6H4a1 1 0 0 1-1-1v-9.5Z" />
              </svg>
              <span>Bảng tin</span>
            </button>
            <button
              className={activeNav === 'explore' ? 'active' : ''}
              type="button"
              onClick={() => {
                setActiveNav('explore')
                resetFilters()
                setShowFeed(true)
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="9" />
                <polygon points="15.5 8.5 13.8 13.8 8.5 15.5 10.2 10.2 15.5 8.5" />
              </svg>
              <span>Khám phá</span>
            </button>
            <button
              className={savedOnly ? 'active' : ''}
              type="button"
              aria-pressed={savedOnly}
              onClick={() => {
                setActiveNav('saved')
                setSavedOnly(true)
                setShowFeed(true)
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 4h12a1 1 0 0 1 1 1v16l-7-4-7 4V5a1 1 0 0 1 1-1Z" />
              </svg>
              <span>Đã lưu</span>
              {savedPostIds.length > 0 && (
                <span className="nav-badge">{savedPostIds.length}</span>
              )}
            </button>
            <button
              className={activeNav === 'profile' ? 'active' : ''}
              type="button"
              onClick={() => {
                setActiveNav('profile')
                setShowAuth(true)
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20a8 8 0 0 1 16 0" />
              </svg>
              <span>Cá nhân</span>
            </button>
            <button
              className={activeNav === 'notifications' ? 'active' : ''}
              type="button"
              onClick={() => {
                setActiveNav('notifications')
                setShowAuth(true)
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9Z" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
              <span>Thông báo</span>
              <span className="nav-badge">3</span>
            </button>
            <button
              className={activeNav === 'settings' ? 'active' : ''}
              type="button"
              onClick={() => {
                setActiveNav('settings')
                setShowAuth(true)
              }}
            >
              <svg viewBox="0 0 24 24" aria-hidden="true">
                <circle cx="12" cy="12" r="3" />
                <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" />
              </svg>
              <span>Cài đặt</span>
            </button>
          </nav>
        </aside>

        <section className="feed-column">
          <section className="hero-banner">
            <div className="hero-copy">
              <p>LỚP ỨNG DỤNG WEB</p>
              <h1>Letters Social Mini</h1>
              <span>Nơi chia sẻ hành trình học tập và sáng tạo cùng nhau.</span>
            </div>
            <div className="hero-art" aria-hidden="true">
              <svg viewBox="0 0 230 145" role="presentation">
                <path className="paper-plane" d="m173 16 43-12-23 37-8-15-12-10Z" />
                <path className="flight-path" d="M183 33c-15 22-34 28-47 16-10-9-2-25 10-25" />
                <path className="envelope-back" d="m24 51 76-37 77 39-77 57L24 51Z" />
                <path className="envelope-front" d="m24 51 76 58 77-56v61H24V51Z" />
                <path className="envelope-flap" d="m24 51 76 58 77-56-77 8-76-10Z" />
                <path className="heart" d="M100 79c-5-5-26-18-26-34 0-17 22-22 29-7 9-15 30-10 30 7 0 16-21 29-33 39Z" />
              </svg>
            </div>
            <button
              className="hero-button"
              type="button"
              onClick={() => setShowForm(true)}
            >
              <span aria-hidden="true">＋</span> Tạo bài viết
            </button>
          </section>

          {showForm && (
            <div className="composer-card">
              <div className="composer-row">
                <div className="composer-avatar">
                  {currentUser ? currentUser.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <button
                  className="composer-prompt"
                  type="button"
                  onClick={() => setShowForm(false)}
                  aria-expanded={showForm}
                >
                  Đóng biểu mẫu đăng bài
                </button>
              </div>
              {sending && (
                <p className="api-status" role="status">Đang gửi bài viết...</p>
              )}
              {sendError && (
                <p className="api-status api-error" role="alert">
                  {sendError}. Vui lòng thử lại.
                </p>
              )}
              <CreatePostForm onAddPost={handleAddPost} sending={sending} />
            </div>
          )}

          <div className="feed-heading">
            <h2>{savedOnly ? 'Bài viết đã lưu' : 'Bảng tin'}</h2>
            <div>
              <button
                className="text-button"
                type="button"
                onClick={() => setShowMap((v) => !v)}
                aria-expanded={showMap}
                style={{ marginRight: '12px' }}
              >
                {showMap ? 'Ẩn bản đồ' : 'Hiện bản đồ'}
              </button>
              <button
                className="text-button"
                type="button"
                onClick={() => setShowFeed((isVisible) => !isVisible)}
                aria-expanded={showFeed}
              >
                {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
              </button>
            </div>
          </div>

          <div className="feed-toolbar">
            <div className="filter-controls">
              <div className="filter-row">
                <label htmlFor="topic-filter">Chủ đề:</label>
                <select
                  id="topic-filter"
                  value={selectedTopic}
                  onChange={(event) => setSelectedTopic(event.target.value)}
                >
                  <option>Tất cả</option>
                  <option>Học tập</option>
                  <option>Công nghệ</option>
                  <option>Chia sẻ</option>
                </select>
              </div>
              <label className="liked-filter">
                <input
                  type="checkbox"
                  checked={likedOnly}
                  onChange={(event) => setLikedOnly(event.target.checked)}
                />
                Chỉ xem bài đã thích
              </label>
              {hasActiveFilter && (
                <button className="clear-filter" type="button" onClick={resetFilters}>
                  Xóa bộ lọc
                </button>
              )}
              <p className="post-count">
                Đang hiển thị {filteredPosts.length}/{posts.length} bài viết
              </p>
              <button
                className="refresh-button"
                type="button"
                onClick={reloadPosts}
                disabled={reloadLoading}
              >
                {reloadLoading ? 'Đang tải...' : '↻ Tải lại'}
              </button>
            </div>
          </div>

          {showMap && (
            <section className="map-panel">
              <h2>Bản đồ cộng đồng Letters Social Mini</h2>
              <MapView onLocationChange={setSelectedLocation} />
              {selectedLocation ? (
                <div className="map-selected-info">
                  <p>
                    Đã chọn: {selectedLocation.lat.toFixed(5)},{' '}
                    {selectedLocation.lng.toFixed(5)}
                  </p>
                  <button
                    type="button"
                    className="use-location-button"
                    onClick={() => {
                      setAttachLocation(true)
                      setShowForm(true)
                    }}
                  >
                    {attachLocation
                      ? '✓ Đã gắn vị trí cho bài đăng'
                      : 'Sử dụng vị trí này cho bài đăng'}
                  </button>
                </div>
              ) : (
                <p>Nhấn vào bản đồ để chọn vị trí.</p>
              )}
            </section>
          )}

          {loading && (
            <p className="api-status" role="status">Đang tải bài viết từ API...</p>
          )}
          {reloadLoading && (
            <p className="api-status" role="status">Đang tải lại dữ liệu API...</p>
          )}
          {error && (
            <p className="api-status api-error" role="alert">
              {error}. Đang dùng dữ liệu mẫu.
            </p>
          )}
          {showFeed && (
            <NewsFeed
              posts={filteredPosts}
              onLike={handleLike}
              savedPostIds={savedPostIds}
              onSave={handleSave}
            />
          )}
        </section>

        <aside className="right-sidebar">
          <section className="side-card featured-card">
            <h2><span aria-hidden="true">↗</span> Nổi bật</h2>
            {featuredPosts.map((post, index) => (
              <div className="featured-person" key={post.id}>
                <span className={`featured-avatar avatar-tone-${index % 3}`}>
                  {getInitials(post.author)}
                </span>
                <span>
                  <strong>{post.author}</strong>
                  <small>{post.likes} lượt thích · {post.topic}</small>
                </span>
              </div>
            ))}
            <button
              className="discover-link"
              type="button"
              onClick={() => {
                resetFilters()
                setShowFeed(true)
              }}
            >
              Khám phá thêm →
            </button>
          </section>
          <section className="side-card topics-card">
            <h2>Chủ đề lớp học</h2>
            <div className="topic-chips">
              {topicOptions.map(({ label, topic }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setSelectedTopic(topic)}
                >
                  {label}
                </button>
              ))}
            </div>
          </section>
          <section className="side-card highlights-card">
            <h2>Điểm nổi bật</h2>
            <p className="highlight-legend">
              <span>Đỏ · Bài thực hành</span>
              <span>Tím · Phần mở rộng</span>
            </p>
            <ol className="highlight-list">
              <li>
                <span className="highlight-badge is-red">1</span>
                <div>
                  <strong>Tạo bài viết</strong>
                  <small>Ẩn và hiện biểu mẫu bằng state.</small>
                </div>
              </li>
              <li>
                <span className="highlight-badge is-red">2</span>
                <div>
                  <strong>Bộ lọc kết hợp</strong>
                  <small>Lọc theo chủ đề và trạng thái đã thích.</small>
                </div>
              </li>
              <li>
                <span className="highlight-badge is-purple">3</span>
                <div>
                  <strong>Bộ đếm X/Y</strong>
                  <small>Cập nhật số bài hiển thị sau khi lọc.</small>
                </div>
              </li>
            </ol>
            <small className="api-summary">{apiPostCount} bài viết được tải từ API</small>
          </section>
        </aside>
      </main>
      <Footer />
      {showAuth && (
        <AuthDialog
          required={false}
          onClose={() => setShowAuth(false)}
          onLogin={handleLogin}
          onSignup={handleSignup}
        />
      )}
    </>
  )
}

export default App
