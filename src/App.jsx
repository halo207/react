import { useEffect, useState } from 'react'
import AuthDialog from './components/AuthDialog'
import CreatePostForm from './components/CreatePostForm'
import Footer from './components/Footer'
import Header from './components/Header'
import NewsFeed from './components/NewsFeed'
import { initialPosts } from './data/posts'
import { getPosts, sendPost } from './services/postService'

function App() {
  const [posts, setPosts] = useState(initialPosts)
  const [showFeed, setShowFeed] = useState(true)
  const [showForm, setShowForm] = useState(false)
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

  return (
    <>
      <Header
        currentUser={currentUser}
        onOpenAuth={() => setShowAuth(true)}
        onLogout={() => setCurrentUser(null)}
        searchQuery={searchQuery}
        onSearch={setSearchQuery}
      />
      <main className="social-layout">
        <aside className="left-sidebar">
          <nav className="quick-links" aria-label="Điều hướng chính">
            <button
              className={!savedOnly ? 'active' : ''}
              type="button"
              onClick={() => {
                setSavedOnly(false)
                setShowFeed(true)
              }}
            >
              <span aria-hidden="true">⌂</span> Bảng tin
            </button>
            <button
              type="button"
              onClick={() => {
                resetFilters()
                setShowFeed(true)
              }}
            >
              <span aria-hidden="true">◉</span> Khám phá
            </button>
            <button
              className={savedOnly ? 'active' : ''}
              type="button"
              aria-pressed={savedOnly}
              onClick={() => {
                setSavedOnly(true)
                setShowFeed(true)
              }}
            >
              <span aria-hidden="true">♧</span> Đã lưu
            </button>
            <button type="button" onClick={() => setShowAuth(true)}>
              <span aria-hidden="true">♙</span> Cá nhân
            </button>
            <button type="button" onClick={() => setShowAuth(true)}>
              <span aria-hidden="true">♧</span> Thông báo
            </button>
            <button type="button" onClick={() => setShowAuth(true)}>
              <span aria-hidden="true">⚙</span> Cài đặt
            </button>
          </nav>
          <section className="profile-card">
            <div className="profile-cover" />
            <div className="profile-avatar">
              {currentUser ? currentUser.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <h2>{currentUser?.name || 'Trường học UDW'}</h2>
            <p>{currentUser ? 'Thành viên lớp học' : 'Ứng dụng Web • 5 tiết'}</p>
            <div className="profile-stats">
              <span><strong>{posts.length}</strong><small>Bài viết</small></span>
              <span><strong>{savedPostIds.length}</strong><small>Đã lưu</small></span>
            </div>
          </section>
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
            <button
              className="text-button"
              type="button"
              onClick={() => setShowFeed((isVisible) => !isVisible)}
              aria-expanded={showFeed}
            >
              {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
            </button>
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
            {featuredPosts.map((post) => (
              <div className="featured-person" key={post.id}>
                <span className="featured-avatar">
                  {post.author.charAt(0).toUpperCase()}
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
          <section className="side-card tips-card">
            <h2>Mẹo học React</h2>
            <p>Hãy sử dụng Conditional Rendering để giao diện phản hồi chính xác với state hiện tại.</p>
            <small>{apiPostCount} bài viết được tải từ API</small>
          </section>
        </aside>
      </main>
      <Footer />
      {showAuth && (
        <AuthDialog
          onClose={() => setShowAuth(false)}
          onLogin={handleLogin}
          onSignup={handleSignup}
        />
      )}
    </>
  )
}

export default App
