import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { supabase } from '../supabaseClient.js'
import { unpackPost, packPost } from '../utils/postData.js'

export default function EditPost() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [upvotes, setUpvotes] = useState(0) // preserved across an edit
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    async function load() {
      const { data, error } = await supabase.from('posts').select('*').eq('id', id).single()
      if (error) setError(error.message)
      else if (data) {
        const post = unpackPost(data)
        setTitle(post.title ?? '')
        setContent(post.body ?? '')
        setImageUrl(post.image_url ?? '')
        setUpvotes(post.upvotes ?? 0)
      }
      setLoading(false)
    }
    load()
  }, [id])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) {
      setError('A title is required.')
      return
    }
    setSaving(true)
    setError(null)

    const { error } = await supabase
      .from('posts')
      .update({
        title: title.trim(),
        content: packPost({ body: content.trim(), imageUrl: imageUrl.trim(), upvotes }),
      })
      .eq('id', id)

    if (error) {
      setError(error.message)
      setSaving(false)
      return
    }
    navigate(`/post/${id}`)
  }

  if (loading) return <p className="muted">Loading…</p>

  return (
    <div className="form-page">
      <Link to={`/post/${id}`} className="back-link">← Back to post</Link>
      <h1>Edit Post</h1>

      <form onSubmit={handleSubmit} className="post-form">
        <label className="field">
          <span className="field__label">Title <span className="req">*</span></span>
          <input
            className="field__input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            required
          />
        </label>

        <label className="field">
          <span className="field__label">Content <span className="optional">(optional)</span></span>
          <textarea
            className="field__input field__textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={6}
          />
        </label>

        <label className="field">
          <span className="field__label">Image URL <span className="optional">(optional)</span></span>
          <input
            className="field__input"
            type="url"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://example.com/hero.jpg"
          />
        </label>

        {imageUrl.trim() && (
          <div className="image-preview">
            <span className="muted small">Preview:</span>
            <img src={imageUrl} alt="Preview" onError={(e) => (e.currentTarget.style.display = 'none')} />
          </div>
        )}

        {error && <div className="banner banner--error">{error}</div>}

        <div className="form-actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate(`/post/${id}`)}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
