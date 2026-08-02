// ---------------------------------------------------------------------------
// The Supabase tables only physically have these columns:
//   posts    -> id, created_at, title, content
//   comments -> id, created_at, post_id, content
//
// The app needs a few more fields (image URL + upvotes on a post, author on a
// comment). Rather than require a database migration, we pack those extra
// fields into the existing `content` text column as a small JSON payload,
// tagged with a marker so we can tell packed content from plain legacy text.
//
// These helpers are the ONLY place that knows about the packing, so the rest
// of the app can read/write posts and comments as if the columns were real.
// ---------------------------------------------------------------------------

const MARKER = '@@MF1@@' // identifies content we packed ourselves

// --- POSTS -----------------------------------------------------------------

// Build the string stored in posts.content
export function packPost({ body = '', imageUrl = '', upvotes = 0 }) {
  return (
    MARKER +
    JSON.stringify({
      body: body || '',
      image_url: imageUrl || '',
      upvotes: Number(upvotes) || 0,
    })
  )
}

// Turn a raw DB row into a post with real-looking fields:
// { ...row, body, image_url, upvotes }
export function unpackPost(row) {
  const raw = row?.content ?? ''
  let body = typeof raw === 'string' ? raw : ''
  let image_url = ''
  let upvotes = 0

  if (typeof raw === 'string' && raw.startsWith(MARKER)) {
    try {
      const obj = JSON.parse(raw.slice(MARKER.length))
      body = obj.body ?? ''
      image_url = obj.image_url ?? ''
      upvotes = Number(obj.upvotes) || 0
    } catch {
      // Corrupt payload — fall back to treating raw as the body.
    }
  }
  return { ...row, body, image_url, upvotes }
}

// --- COMMENTS --------------------------------------------------------------

export function packComment({ body = '', author = '', likes = 0, dislikes = 0 }) {
  return (
    MARKER +
    JSON.stringify({
      body: body || '',
      author: author || '',
      likes: Number(likes) || 0,
      dislikes: Number(dislikes) || 0,
    })
  )
}

export function unpackComment(row) {
  const raw = row?.content ?? ''
  let body = typeof raw === 'string' ? raw : ''
  let author = ''
  let likes = 0
  let dislikes = 0

  if (typeof raw === 'string' && raw.startsWith(MARKER)) {
    try {
      const obj = JSON.parse(raw.slice(MARKER.length))
      body = obj.body ?? ''
      author = obj.author ?? ''
      likes = Number(obj.likes) || 0
      dislikes = Number(obj.dislikes) || 0
    } catch {
      // ignore, keep raw as body
    }
  }
  return { ...row, body, author, likes, dislikes }
}
