const API_BASE_URL = 'http://localhost:6543/api/v1';

/**
 * Error khusus API.
 * - status : kode HTTP
 * - errors : objek { field: [pesan, ...] } dari validasi Marshmallow (HTTP 400)
 */
export class ApiError extends Error {
  constructor(message, status, errors = null) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

async function request(path, options = {}, fallbackMessage = 'Request failed') {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch {
    throw new ApiError('Cannot reach the server. Is the Pyramid backend running on port 6543?', 0);
  }

  if (response.status === 204) return null;

  let data = null;
  try {
    data = await response.json();
  } catch {
    // Respons non-JSON (misalnya HTML 500)
  }

  if (!response.ok) {
    if (data && data.errors) {
      throw new ApiError('Please fix the validation errors', response.status, data.errors);
    }
    if (data && data.error) {
      throw new ApiError(data.error, response.status);
    }
    throw new ApiError(`${fallbackMessage} (HTTP ${response.status})`, response.status);
  }
  return data;
}

function jsonOptions(method, body) {
  return {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  };
}

export const authorApi = {
  getAll: () => request('/authors', {}, 'Failed to fetch authors'),
  getById: (id) => request(`/authors/${id}`, {}, `Failed to fetch author ${id}`),
  create: (author) => request('/authors', jsonOptions('POST', author), 'Failed to create author'),
  update: (id, data) => request(`/authors/${id}`, jsonOptions('PUT', data), 'Failed to update author'),
  delete: (id) => request(`/authors/${id}`, { method: 'DELETE' }, 'Failed to delete author'),
};

export const bookApi = {
  getAll: (authorId) =>
    request(authorId ? `/books?author_id=${authorId}` : '/books', {}, 'Failed to fetch books'),
  getById: (id) => request(`/books/${id}`, {}, `Failed to fetch book ${id}`),
  create: (book) => request('/books', jsonOptions('POST', book), 'Failed to create book'),
  update: (id, data) => request(`/books/${id}`, jsonOptions('PUT', data), 'Failed to update book'),
  delete: (id) => request(`/books/${id}`, { method: 'DELETE' }, 'Failed to delete book'),
};
