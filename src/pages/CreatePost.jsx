import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../supabaseClient.js'
import { packPost } from '../utils/postData.js'

export default function CreatePost() {
  const navigate = useNavigate()
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(e) {
    e.preventDefault()
    if (!title.trim()) {
      setError('A title is required.')
      return
    }
    setSubmitting(true)
    setError(null)

    const { data, error } = await supabase
      .from('posts')
      .insert({
        title: title.trim(),
        content: packPost({ body: content.trim(), imageUrl: imageUrl.trim(), upvotes: 0 }),
      })
      .select()
      .single()

    if (error) {
      setError(error.message)
      setSubmitting(false)
      return
    }
    navigate(`/post/${data.id}`)
  }

  return (
    <div className="form-page">
      <h1>Create a New Post</h1>
      <p className="muted">Start a discussion. Only a title is required.</p>

      <form onSubmit={handleSubmit} className="post-form">
        <label className="field">
          <span className="field__label">Title <span className="req">*</span></span>
          <input
            className="field__input"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Who is the strongest Avenger?"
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
            placeholder="Add more detail to your post…"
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
            <img src={imageUrl} alt="Preview" onError={(e) => (e.currentTarget.style.display = 'none')} onLoad={(e) => (e.currentTarget.style.display = 'block')} />
          </div>
        )}

        {error && <div className="banner banner--error">{error}</div>}

        <div className="form-actions">
          <button type="submit" className="btn btn--primary" disabled={submitting}>
            {submitting ? 'Posting…' : 'Create Post'}
          </button>
          <button type="button" className="btn btn--ghost" onClick={() => navigate('/')}>
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}
