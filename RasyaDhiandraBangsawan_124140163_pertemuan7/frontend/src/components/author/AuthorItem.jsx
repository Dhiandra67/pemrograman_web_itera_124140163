import React from 'react';
import { Link } from 'react-router-dom';

const AuthorItem = ({ author, onDelete }) => {
  return (
    <tr>
      <td className="py-4 px-4">
        <Link
          to={`/authors/${author.id}`}
          className="text-blue-600 hover:text-blue-800 font-medium"
        >
          {author.name}
        </Link>
      </td>
      <td className="py-4 px-4">{author.email}</td>
      <td className="py-4 px-4 text-gray-600">{author.bio || '-'}</td>
      <td className="py-4 px-4 text-right space-x-2">
        <Link
          to={`/authors/${author.id}/edit`}
          className="text-blue-600 hover:text-blue-800"
        >
          Edit
        </Link>
        <button onClick={onDelete} className="text-red-600 hover:text-red-800">
          Delete
        </button>
      </td>
    </tr>
  );
};

export default AuthorItem;
