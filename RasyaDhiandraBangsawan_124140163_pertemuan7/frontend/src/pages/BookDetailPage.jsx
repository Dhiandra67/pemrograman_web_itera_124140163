import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { bookApi } from '../api/libraryApi';

const BookDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    const fetchBook = async () => {
      try {
        setBook(await bookApi.getById(parseInt(id, 10)));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load book');
      } finally {
        setLoading(false);
      }
    };
    fetchBook();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this book?')) return;
    setActionError(null);
    try {
      await bookApi.delete(book.id);
      navigate('/books');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete book');
    }
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-red-500 p-4">{error}</div>;
  if (!book) return <div className="text-center p-4">Book not found</div>;

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white shadow-md rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-4">{book.title}</h1>

        {actionError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {actionError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-sm text-gray-500">Author</p>
            {book.author ? (
              <Link to={`/authors/${book.author.id}`} className="text-blue-600 hover:text-blue-800">
                {book.author.name}
              </Link>
            ) : (
              <p>-</p>
            )}
          </div>
          <div>
            <p className="text-sm text-gray-500">ISBN</p>
            <p>{book.isbn}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Price</p>
            <p>Rp {Number(book.price).toLocaleString('id-ID')}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Stock</p>
            <p>{book.stock}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Published year</p>
            <p>{book.published_year || '-'}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Created</p>
            <p>{new Date(book.created_at).toLocaleDateString()}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-gray-500">Description</p>
            <p>{book.description || 'No description available'}</p>
          </div>
        </div>

        <div className="flex space-x-4">
          <button
            onClick={() => navigate(`/books/${book.id}/edit`)}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
          >
            Edit
          </button>
          <button
            onClick={handleDelete}
            className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded"
          >
            Delete
          </button>
          <button
            onClick={() => navigate('/books')}
            className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded"
          >
            Back to List
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookDetailPage;
