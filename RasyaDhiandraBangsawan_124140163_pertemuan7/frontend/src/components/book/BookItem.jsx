import React from 'react';
import { Link } from 'react-router-dom';

const BookItem = ({ book, onDelete }) => {
  return (
    <tr>
      <td className="py-4 px-4">
        <Link
          to={`/books/${book.id}`}
          className="text-blue-600 hover:text-blue-800 font-medium"
        >
          {book.title}
        </Link>
      </td>
      <td className="py-4 px-4">
        {book.author ? (
          <Link to={`/authors/${book.author.id}`} className="text-gray-700 hover:underline">
            {book.author.name}
          </Link>
        ) : (
          '-'
        )}
      </td>
      <td className="py-4 px-4">{book.isbn}</td>
      <td className="py-4 px-4">Rp {Number(book.price).toLocaleString('id-ID')}</td>
      <td className="py-4 px-4">
        <span
          className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
            book.stock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
          }`}
        >
          {book.stock > 0 ? `${book.stock} in stock` : 'Out of stock'}
        </span>
      </td>
      <td className="py-4 px-4 text-right space-x-2">
        <Link to={`/books/${book.id}/edit`} className="text-blue-600 hover:text-blue-800">
          Edit
        </Link>
        <button onClick={onDelete} className="text-red-600 hover:text-red-800">
          Delete
        </button>
      </td>
    </tr>
  );
};

export default BookItem;
