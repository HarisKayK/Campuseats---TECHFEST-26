// One small function for every call to our backend.
// It adds the login token and turns server errors into JS errors.
export const getToken = () => localStorage.getItem('token');

export async function api(path, { method = 'GET', body } = {}) {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  const token = getToken();
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`/api${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try { data = await res.json(); } catch { /* empty body */ }

  if (!res.ok) {
    const err = new Error((data && data.message) || 'Something went wrong');
    err.status = res.status;
    err.fields = (data && data.errors) || {}; // per-field messages from the backend
    throw err;
  }
  return data;
}
