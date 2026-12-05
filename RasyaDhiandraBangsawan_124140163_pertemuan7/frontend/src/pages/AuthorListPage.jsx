import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { authorApi } from '../api/libraryApi';
import AuthorList from '../components/author/AuthorList';

const AuthorListPage = () => {
  const [authors, setAuthors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [actionError, setActionError] = useState(null);

  useEffect(() => {
    const fetchAuthors = async () => {
      try {
        setAuthors(await authorApi.getAll());
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Unexpected error occurred');
      } finally {
        setLoading(false);
      }
    };
    fetchAuthors();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this author?')) return;
    setActionError(null);
    try {
      await authorApi.delete(id);
      setAuthors((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      // Contoh: 409 jika penulis masih memiliki buku aktif
      setActionError(err instanceof Error ? err.message : 'Failed to delete author');
    }
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;
  if (error) return <div className="text-red-500 p-4">{error}</div>;

  return (
    <div className="container mx-auto p-4">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Authors</h1>
        <Link
          to="/authors/new"
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded"
        >
          Add New Author
        </Link>
      </div>

      {actionError && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {actionError}
        </div>
      )}

      {authors.length === 0 ? (
        <p className="text-gray-500">No authors found.</p>
      ) : (
        <AuthorList authors={authors} onDelete={handleDelete} />
      )}
    </div>
  );
};

export default AuthorListPage;
