import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authorApi, ApiError } from '../api/libraryApi';

const inputClass =
  'shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none';

const AuthorFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [formData, setFormData] = useState({ name: '', email: '', bio: '' });
  const [loading, setLoading] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    const fetchAuthor = async () => {
      if (!isEditMode) return;
      try {
        const author = await authorApi.getById(parseInt(id, 10));
        setFormData({ name: author.name, email: author.email, bio: author.bio || '' });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load author');
      } finally {
        setLoading(false);
      }
    };
    fetchAuthor();
  }, [id, isEditMode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (validationErrors[name]) {
      setValidationErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validate = () => {
    const errors = {};
    if (!formData.name) errors.name = 'Name is required';
    else if (formData.name.length < 2) errors.name = 'Name must be at least 2 characters';
    else if (formData.name.length > 100) errors.name = 'Name must be at most 100 characters';

    if (!isEditMode) {
      if (!formData.email) errors.email = 'Email is required';
      else if (!/^\S+@\S+\.\S+$/.test(formData.email)) errors.email = 'Email is not valid';
    }
    if (formData.bio && formData.bio.length > 1000) {
      errors.bio = 'Bio must be at most 1000 characters';
    }
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setSubmitting(true);
    setError(null);
    try {
      const bio = formData.bio.trim() === '' ? null : formData.bio;
      if (isEditMode) {
        await authorApi.update(parseInt(id, 10), { name: formData.name, bio });
      } else {
        await authorApi.create({ name: formData.name, email: formData.email, bio });
      }
      navigate('/authors');
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
        // Ambil pesan pertama dari tiap field (format Marshmallow)
        const formatted = Object.fromEntries(
          Object.entries(err.errors).map(([key, msgs]) => [
            key,
            Array.isArray(msgs) ? msgs[0] : String(msgs),
          ])
        );
        setValidationErrors(formatted);
      }
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="text-center p-4">Loading...</div>;

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">{isEditMode ? 'Edit' : 'Create'} Author</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6">
        <div className="mb-4">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="name">
            Name*
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            className={`${inputClass} ${validationErrors.name ? 'border-red-500' : ''}`}
          />
          {validationErrors.name && (
            <p className="text-red-500 text-xs italic mt-1">{validationErrors.name}</p>
          )}
        </div>

        {!isEditMode && (
          <div className="mb-4">
            <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="email">
              Email*
            </label>
            <input
              id="email"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleChange}
              className={`${inputClass} ${validationErrors.email ? 'border-red-500' : ''}`}
            />
            {validationErrors.email && (
              <p className="text-red-500 text-xs italic mt-1">{validationErrors.email}</p>
            )}
          </div>
        )}

        <div className="mb-6">
          <label className="block text-gray-700 text-sm font-bold mb-2" htmlFor="bio">
            Bio
          </label>
          <textarea
            id="bio"
            name="bio"
            rows={3}
            value={formData.bio}
            onChange={handleChange}
            className={inputClass}
          />
          {validationErrors.bio && (
            <p className="text-red-500 text-xs italic mt-1">{validationErrors.bio}</p>
          )}
        </div>

        <div className="flex items-center justify-between">
          <button
            type="submit"
            disabled={submitting}
            className={`bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 px-4 rounded ${
              submitting ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            {submitting ? 'Saving...' : isEditMode ? 'Update' : 'Create'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/authors')}
            className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AuthorFormPage;
