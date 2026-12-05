import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authorApi, bookApi } from '../api/libraryApi';
import BookList from '../components/book/BookList';

const BookListPage = () => {
  const [books, setBooks] = useState([]);
  const [authors, setAuthors] = useState([]);
  const [authorFilter, setAuthorFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);

  // Daftar penulis untuk dropdown filter
  useEffect(() => {
    authorApi.getAll().then(setAuthors).catch(() => setAuthors([]));
  }, []);

  // Muat buku; ulangi setiap filter penulis berubah
  useEffect(() => {
    const fetchBooks = async () => {
      setLoading(true);
      setError(null);
      try {
        setBooks(await bookApi.getAll(authorFilter || undefined));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unexpected error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchBooks();
  }, [authorFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    setActionError(null);
    try {
      await bookApi.delete(id);
      setBooks((prev) => prev.filter((b) => b.id !== id));
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete book');
    }
  };

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Books</h1>
        <Link
          to="/books/new"
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
        >
          Add New Book
        </Link>
      </div>

      <div className="mb-4">
        <label className="text-sm text-gray-600 mr-2" htmlFor="authorFilter">
          Filter by author:
        </label>
        <select
          id="authorFilter"
          value={authorFilter}
          onChange={(e) => setAuthorFilter(e.target.value)}
          className="border rounded py-1 px-2 bg-white"
        >
          <option value="">All authors</option>
          {authors.map((a) => (
            <option key={a.id} value={a.id}>
              {a.name}
            </option>
          ))}
        </select>
      </div>

      {actionError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {actionError}
        </div>
      )}

      {loading ? (
        <div className="text-center p-4">Loading...</div>
      ) : error ? (
        <div className="text-red-500 p-4">{error}</div>
      ) : books.length === 0 ? (
        <p className="text-gray-500">No books found.</p>
      ) : (
        <BookList books={books} onDelete={handleDelete} />
      )}
    </div>
  );
};

export default BookListPage;
