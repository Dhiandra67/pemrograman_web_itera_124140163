import React, { useEffect, useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { authorApi } from '../api/libraryApi';

const AuthorDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [author, setAuthor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    const fetchAuthor = async () => {
      try {
        setAuthor(await authorApi.getById(parseInt(id, 10)));
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load author');
      } finally {
        setLoading(false);
      }
    };
    fetchAuthor();
  }, [id]);

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this author?')) return;
    setActionError(null);
    try {
      await authorApi.delete(author.id);
      navigate('/authors');
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete author');
    }
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-red-500 p-4">{error}</div>;
  if (!author) return <div className="text-center p-4">Author not found</div>;

  return (
    <div className="container mx-auto p-4">
      <div className="bg-white shadow-md rounded-lg p-6">
        <h1 className="text-2xl font-bold mb-4">{author.name}</h1>

        {actionError && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {actionError}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <p className="text-sm text-gray-500">Email</p>
            <p>{author.email}</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Joined</p>
            <p>{new Date(author.created_at).toLocaleDateString()}</p>
          </div>
          <div className="md:col-span-2">
            <p className="text-sm text-gray-500">Bio</p>
            <p>{author.bio || 'No bio available'}</p>
          </div>
        </div>

        <h2 className="text-lg font-semibold mb-2">Books by this author</h2>
        {author.books && author.books.length > 0 ? (
          <ul className="list-disc ml-6 mb-6">
            {author.books.map((book) => (
              <li key={book.id}>
                <Link to={`/books/${book.id}`} className="text-blue-600 hover:text-blue-800">
                  {book.title}
                </Link>{' '}
                <span className="text-gray-500 text-sm">({book.isbn})</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-gray-500 mb-6">No books yet.</p>
        )}

        <div className="flex space-x-4">
          <button
            onClick={() => navigate(`/authors/${author.id}/edit`)}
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
            onClick={() => navigate('/authors')}
            className="bg-gray-300 hover:bg-gray-400 text-gray-800 px-4 py-2 rounded"
          >
            Back to List
          </button>
        </div>
      </div>
    </div>
  );
};

export default AuthorDetailPage;
