export const api = async (path, { method = 'GET', body, auth = true } = {}) => {
  const user = JSON.parse(localStorage.getItem('vp_user') || 'null')

  const res = await fetch(`/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(auth && user ? { Authorization: `Bearer ${user.token}` } : {})
    },
    body: body ? JSON.stringify(body) : undefined
  })

  const text = await res.text()
  let data = {}
  try {
    data = JSON.parse(text)
  } catch {
    // JSON nahi hai, shayad HTML 404 page hai
  }

  if (!res.ok) {
    console.log('API ERROR', res.status, path, text.slice(0, 300))
    throw new Error(data.error || `Request failed (status ${res.status})`)
  }
  return data
}