import { Routes, Route, Link, NavLink } from 'react-router-dom'
import Home from './pages/Home.jsx'
import CreatePost from './pages/CreatePost.jsx'
import PostDetail from './pages/PostDetail.jsx'
import EditPost from './pages/EditPost.jsx'

export default function App() {
  return (
    <div className="app">
      <header className="navbar">
        <Link to="/" className="brand">
          <span className="brand-mark">M</span>
          <span className="brand-text">Marvel&nbsp;Forum</span>
        </Link>
        <nav className="nav-links">
          <NavLink to="/" end className="nav-link">Home</NavLink>
          <NavLink to="/create" className="nav-link nav-link--cta">+ New Post</NavLink>
        </nav>
      </header>

      <main className="content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/create" element={<CreatePost />} />
          <Route path="/post/:id" element={<PostDetail />} />
          <Route path="/post/:id/edit" element={<EditPost />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>

      <footer className="footer">
        <p>Marvel Forum — a fan community for heroes & villains alike. Built with React + Supabase.</p>
      </footer>
    </div>
  )
}

function NotFound() {
  return (
    <div className="empty-state">
      <h2>Lost in the multiverse</h2>
      <p>That page doesn't exist.</p>
      <Link to="/" className="btn btn--primary">Back to Home</Link>
    </div>
  )
}
