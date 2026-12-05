import React from 'react';
import AuthorItem from './AuthorItem';

const th = 'py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider';

const AuthorList = ({ authors, onDelete }) => {
  return (
    <div className="bg-white shadow-md rounded-lg overflow-x-auto">
      <table className="min-w-full">
        <thead className="bg-gray-100">
          <tr>
            <th className={th}>Name</th>
            <th className={th}>Email</th>
            <th className={th}>Bio</th>
            <th className={`${th} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {authors.map((author) => (
            <AuthorItem
              key={author.id}
              author={author}
              onDelete={() => onDelete(author.id)}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default AuthorList;
