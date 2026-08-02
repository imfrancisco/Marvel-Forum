import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../supabaseClient.js'
import { timeAgo } from '../utils/time.js'
import { unpackPost, packPost, unpackComment, packComment } from '../utils/postData.js'

export default function PostDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [post, setPost] = useState(null)
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const [commentText, setCommentText] = useState('')
  const [commentAuthor, setCommentAuthor] = useState('')
  const [postingComment, setPostingComment] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    loadEverything()
  }, [id])

  async function loadEverything() {
    setLoading(true)
    setError(null)
    const [{ data: postData, error: postErr }, { data: commentData, error: commentErr }] =
      await Promise.all([
        supabase.from('posts').select('*').eq('id', id).single(),
        supabase.from('comments').select('*').eq('post_id', id).order('created_at', { ascending: true }),
      ])

    if (postErr) setError(postErr.message)
    else setPost(unpackPost(postData))
    if (!commentErr) setComments((commentData ?? []).map(unpackComment))
    setLoading(false)
  }

  async function handleUpvote() {
    const next = (post.upvotes ?? 0) + 1
    // Optimistic update for a snappy feel.
    setPost((p) => ({ ...p, upvotes: next }))
    // Upvotes live inside the packed `content`, so re-pack with the new count.
    const content = packPost({ body: post.body, imageUrl: post.image_url, upvotes: next })
    const { error } = await supabase.from('posts').update({ content }).eq('id', id)
    if (error) {
      // Roll back if it failed.
      setPost((p) => ({ ...p, upvotes: (p.upvotes ?? 1) - 1 }))
    }
  }

  async function handleAddComment(e) {
    e.preventDefault()
    if (!commentText.trim()) return
    setPostingComment(true)

    const { data, error } = await supabase
      .from('comments')
      .insert({
        post_id: Number(id),
        content: packComment({ body: commentText.trim(), author: commentAuthor.trim() }),
      })
      .select()
      .single()

    if (!error && data) {
      setComments((c) => [...c, unpackComment(data)])
      setCommentText('')
      setCommentAuthor('')
    } else if (error) {
      setError(error.message)
    }
    setPostingComment(false)
  }

  async function handleDeletePost() {
    if (!window.confirm('Delete this post permanently? This cannot be undone.')) return
    setDeleting(true)
    const { error } = await supabase.from('posts').delete().eq('id', id)
    if (error) {
      setError(error.message)
      setDeleting(false)
      return
    }
    navigate('/')
  }

  async function handleCommentVote(comment, kind) {
    const updated = {
      ...comment,
      likes: comment.likes + (kind === 'like' ? 1 : 0),
      dislikes: comment.dislikes + (kind === 'dislike' ? 1 : 0),
    }
    // Optimistic update.
    setComments((list) => list.map((c) => (c.id === comment.id ? updated : c)))
    // Likes/dislikes are packed inside the comment's content column.
    const content = packComment({
      body: updated.body,
      author: updated.author,
      likes: updated.likes,
      dislikes: updated.dislikes,
    })
    const { error } = await supabase.from('comments').update({ content }).eq('id', comment.id)
    if (error) {
      // Roll back on failure.
      setComments((list) => list.map((c) => (c.id === comment.id ? comment : c)))
    }
  }

  if (loading) return <p className="muted">Loading post…</p>

  if (error && !post) {
    return (
      <div className="banner banner--error">
        <strong>Couldn't load this post.</strong> {error}
        <div><Link to="/" className="btn btn--ghost">Back to Home</Link></div>
      </div>
    )
  }

  if (!post) {
    return (
      <div className="empty-state">
        <h2>Post not found</h2>
        <Link to="/" className="btn btn--primary">Back to Home</Link>
      </div>
    )
  }

  return (
    <article className="post-detail">
      <Link to="/" className="back-link">← Back to feed</Link>

      <div className="post-detail__meta">Posted {timeAgo(post.created_at)}</div>
      <h1 className="post-detail__title">{post.title}</h1>

      {post.image_url && (
        <img
          className="post-detail__image"
          src={post.image_url}
          alt={post.title}
          onError={(e) => (e.currentTarget.style.display = 'none')}
        />
      )}

      {post.body && <p className="post-detail__content">{post.body}</p>}

      <div className="post-detail__actions">
        <button className="btn btn--upvote" onClick={handleUpvote}>
          ▲ Upvote <span className="upvote-num">{post.upvotes ?? 0}</span>
        </button>
        <Link to={`/post/${post.id}/edit`} className="btn btn--ghost">Edit</Link>
        <button className="btn btn--danger" onClick={handleDeletePost} disabled={deleting}>
          {deleting ? 'Deleting…' : 'Delete'}
        </button>
      </div>

      {error && <div className="banner banner--error">{error}</div>}

      <section className="comments">
        <h2 className="comments__heading">Comments ({comments.length})</h2>

        <form className="comment-form" onSubmit={handleAddComment}>
          <input
            className="field__input"
            type="text"
            placeholder="Your name (optional)"
            value={commentAuthor}
            onChange={(e) => setCommentAuthor(e.target.value)}
            maxLength={60}
          />
          <textarea
            className="field__input field__textarea"
            placeholder="Add a comment…"
            value={commentText}
            onChange={(e) => setCommentText(e.target.value)}
            rows={3}
            required
          />
          <button type="submit" className="btn btn--primary" disabled={postingComment || !commentText.trim()}>
            {postingComment ? 'Posting…' : 'Add Comment'}
          </button>
        </form>

        {comments.length === 0 ? (
          <p className="muted">No comments yet. Start the conversation!</p>
        ) : (
          <ul className="comment-list">
            {comments.map((c) => (
              <li key={c.id} className="comment">
                <div className="comment__head">
                  <span className="comment__author">{c.author || 'Anonymous'}</span>
                  <span className="comment__time">{timeAgo(c.created_at)}</span>
                </div>
                <p className="comment__body">{c.body}</p>
                <div className="comment__actions">
                  <button
                    className="react-btn"
                    onClick={() => handleCommentVote(c, 'like')}
                    aria-label="Like comment"
                  >
                    👍 <span>{c.likes ?? 0}</span>
                  </button>
                  <button
                    className="react-btn"
                    onClick={() => handleCommentVote(c, 'dislike')}
                    aria-label="Dislike comment"
                  >
                    👎 <span>{c.dislikes ?? 0}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </article>
  )
}
