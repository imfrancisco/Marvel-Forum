import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../supabaseClient.js'
import { timeAgo } from '../utils/time.js'
import { unpackPost } from '../utils/postData.js'

export default function Home() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')
  const [sortBy, setSortBy] = useState('created_at') // 'created_at' | 'upvotes'

  useEffect(() => {
    fetchPosts()
  }, [])

  async function fetchPosts() {
    setLoading(true)
    setError(null)
    // We must read `content` to derive the upvote count (it's packed in there),
    // but the feed only ever *displays* time, title and upvotes — never the body.
    const { data, error } = await supabase
      .from('posts')
      .select('id, created_at, title, content')
      .order('created_at', { ascending: false })

    if (error) setError(error.message)
    else setPosts((data ?? []).map(unpackPost))
    setLoading(false)
  }

  const visiblePosts = posts
    .filter((p) => p.title.toLowerCase().includes(search.trim().toLowerCase()))
    .sort((a, b) => {
      if (sortBy === 'upvotes') return (b.upvotes ?? 0) - (a.upvotes ?? 0)
      return new Date(b.created_at) - new Date(a.created_at)
    })

  return (
    <div className="home">
      <section className="hero">
        <h1>Welcome to the Marvel Forum</h1>
        <p>Share theories, rank the heroes, and debate the multiverse with fellow fans.</p>
      </section>

      <div className="toolbar">
        <input
          className="search-input"
          type="search"
          placeholder="Search posts by title…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search posts by title"
        />
        <div className="sort-group">
          <span className="sort-label">Sort by:</span>
          <button
            className={`chip ${sortBy === 'created_at' ? 'chip--active' : ''}`}
            onClick={() => setSortBy('created_at')}
          >
            Newest
          </button>
          <button
            className={`chip ${sortBy === 'upvotes' ? 'chip--active' : ''}`}
            onClick={() => setSortBy('upvotes')}
          >
            Most Upvoted
          </button>
        </div>
      </div>

      {loading && <p className="muted">Loading posts…</p>}

      {error && (
        <div className="banner banner--error">
          <strong>Couldn't load posts.</strong> {error}
        </div>
      )}

      {!loading && !error && visiblePosts.length === 0 && (
        <div className="empty-state">
          {posts.length === 0 ? (
            <>
              <h2>No posts yet</h2>
              <p>Be the first to start a discussion.</p>
              <Link to="/create" className="btn btn--primary">Create a Post</Link>
            </>
          ) : (
            <>
              <h2>No matches</h2>
              <p>No posts match “{search}”.</p>
            </>
          )}
        </div>
      )}

      <ul className="feed">
        {visiblePosts.map((post) => (
          <li key={post.id}>
            <Link to={`/post/${post.id}`} className="post-card">
              <div className="post-card__votes">
                <span className="vote-arrow">▲</span>
                <span className="vote-count">{post.upvotes ?? 0}</span>
              </div>
              <div className="post-card__body">
                <span className="post-card__meta">Posted {timeAgo(post.created_at)}</span>
                <h3 className="post-card__title">{post.title}</h3>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
