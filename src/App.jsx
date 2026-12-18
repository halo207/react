import { useEffect, useState } from 'react'
import CreatePostForm from './components/CreatePostForm'
import Footer from './components/Footer'
import Header from './components/Header'
import NewsFeed from './components/NewsFeed'
import { initialPosts } from './data/posts'

function App() {
  const [posts, setPosts] = useState(initialPosts)
  const [showFeed, setShowFeed] = useState(true)

  console.log('Render App')

  function handleAddPost(newPostData) {
    const time = new Date().toLocaleTimeString('vi-VN', {
      hour: '2-digit',
      minute: '2-digit',
    })

    const newPost = {
      id: Date.now(),
      ...newPostData,
      time,
      likes: 0,
    }

    setPosts((previousPosts) => [newPost, ...previousPosts])
  }

  function handleLike(id) {
    setPosts((previousPosts) =>
      previousPosts.map((post) =>
        post.id === id ? { ...post, likes: post.likes + 1 } : post,
      ),
    )
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`
  }, [posts.length])

  return (
    <>
      <Header />
      <main className="page">
        <CreatePostForm onAddPost={handleAddPost} />
        <button
          className="feed-toggle"
          type="button"
          onClick={() => setShowFeed((isVisible) => !isVisible)}
          aria-expanded={showFeed}
        >
          {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
        </button>
        {showFeed && <NewsFeed posts={posts} onLike={handleLike} />}
      </main>
      <Footer />
    </>
  )
}

export default App
