import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { authorApi, bookApi, ApiError } from '../api/libraryApi';

const inputClass =
  'shadow appearance-none border rounded w-full py-2 px-3 text-gray-700 leading-tight focus:outline-none';
const labelClass = 'block text-gray-700 text-sm font-bold mb-2';

const BookFormPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [authors, setAuthors] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    isbn: '',
    description: '',
    price: '',
    published_year: '',
    stock: '0',
    author_id: '',
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});

  useEffect(() => {
    const init = async () => {
      try {
        setAuthors(await authorApi.getAll());
        if (isEditMode) {
          const book = await bookApi.getById(parseInt(id, 10));
          setFormData({
            title: book.title,
            isbn: book.isbn,
            description: book.description || '',
            price: String(book.price),
            published_year: book.published_year ? String(book.published_year) : '',
            stock: String(book.stock),
            author_id: String(book.author_id),
          });
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load data');
      } finally {
        setLoading(false);
      }
    };
    init();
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
    const price = parseFloat(formData.price);
    const stock = parseInt(formData.stock, 10);

    if (!formData.title) errors.title = 'Title is required';
    else if (formData.title.length < 2) errors.title = 'Title must be at least 2 characters';
    else if (formData.title.length > 200) errors.title = 'Title must be at most 200 characters';

    if (!isEditMode) {
      if (!formData.isbn) errors.isbn = 'ISBN is required';
      else if (formData.isbn.length < 10 || formData.isbn.length > 20) {
        errors.isbn = 'ISBN must be between 10 and 20 characters';
      }
    }
    if (!formData.author_id) errors.author_id = 'Author is required';
    if (Number.isNaN(price) || price <= 0) errors.price = 'Price must be greater than 0';
    if (Number.isNaN(stock) || stock < 0) errors.stock = 'Stock must be 0 or more';

    if (formData.published_year) {
      const year = parseInt(formData.published_year, 10);
      if (Number.isNaN(year) || year < 1450 || year > 2100) {
        errors.published_year = 'Year must be between 1450 and 2100';
      }
    }
    if (formData.description && formData.description.length > 1000) {
      errors.description = 'Description must be at most 1000 characters';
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
      const payload = {
        title: formData.title,
        description: formData.description.trim() === '' ? null : formData.description,
        price: parseFloat(formData.price),
        published_year: formData.published_year ? parseInt(formData.published_year, 10) : null,
        stock: parseInt(formData.stock, 10),
        author_id: parseInt(formData.author_id, 10),
      };
      if (isEditMode) {
        await bookApi.update(parseInt(id, 10), payload);
      } else {
        await bookApi.create({ ...payload, isbn: formData.isbn });
      }
      navigate('/books');
    } catch (err) {
      if (err instanceof ApiError && err.errors) {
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

  const fieldError = (name) =>
    validationErrors[name] ? (
      <p className="text-red-500 text-xs italic mt-1">{validationErrors[name]}</p>
    ) : null;
  const border = (name) => (validationErrors[name] ? 'border-red-500' : '');

  return (
    <div className="container mx-auto p-4">
      <h1 className="text-2xl font-bold mb-6">{isEditMode ? 'Edit' : 'Create'} Book</h1>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="bg-white shadow-md rounded-lg p-6">
        <div className="mb-4">
          <label className={labelClass} htmlFor="title">Title*</label>
          <input
            id="title" name="title" type="text"
            value={formData.title} onChange={handleChange}
            className={`${inputClass} ${border('title')}`}
          />
          {fieldError('title')}
        </div>

        <div className="mb-4">
          <label className={labelClass} htmlFor="author_id">Author*</label>
          <select
            id="author_id" name="author_id"
            value={formData.author_id} onChange={handleChange}
            className={`${inputClass} bg-white ${border('author_id')}`}
          >
            <option value="">-- Select author --</option>
            {authors.map((a) => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </select>
          {fieldError('author_id')}
        </div>

        {!isEditMode && (
          <div className="mb-4">
            <label className={labelClass} htmlFor="isbn">ISBN*</label>
            <input
              id="isbn" name="isbn" type="text"
              value={formData.isbn} onChange={handleChange}
              className={`${inputClass} ${border('isbn')}`}
            />
            {fieldError('isbn')}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className={labelClass} htmlFor="price">Price*</label>
            <input
              id="price" name="price" type="number" step="0.01" min="0.01"
              value={formData.price} onChange={handleChange}
              className={`${inputClass} ${border('price')}`}
            />
            {fieldError('price')}
          </div>
          <div>
            <label className={labelClass} htmlFor="stock">Stock</label>
            <input
              id="stock" name="stock" type="number" min="0"
              value={formData.stock} onChange={handleChange}
              className={`${inputClass} ${border('stock')}`}
            />
            {fieldError('stock')}
          </div>
          <div>
            <label className={labelClass} htmlFor="published_year">Published year</label>
            <input
              id="published_year" name="published_year" type="number"
              value={formData.published_year} onChange={handleChange}
              className={`${inputClass} ${border('published_year')}`}
            />
            {fieldError('published_year')}
          </div>
        </div>

        <div className="mb-6">
          <label className={labelClass} htmlFor="description">Description</label>
          <textarea
            id="description" name="description" rows={3}
            value={formData.description} onChange={handleChange}
            className={inputClass}
          />
          {fieldError('description')}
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
            onClick={() => navigate('/books')}
            className="bg-gray-300 hover:bg-gray-400 text-gray-800 font-bold py-2 px-4 rounded"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default BookFormPage;
