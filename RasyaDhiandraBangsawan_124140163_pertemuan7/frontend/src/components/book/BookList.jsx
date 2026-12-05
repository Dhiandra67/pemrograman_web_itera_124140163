import React from 'react';
import BookItem from './BookItem';

const th = 'py-3 px-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider';

const BookList = ({ books, onDelete }) => {
  return (
    <div className="bg-white shadow-md rounded-lg overflow-x-auto">
      <table className="min-w-full">
        <thead className="bg-gray-100">
          <tr>
            <th className={th}>Title</th>
            <th className={th}>Author</th>
            <th className={th}>ISBN</th>
            <th className={th}>Price</th>
            <th className={th}>Stock</th>
            <th className={`${th} text-right`}>Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {books.map((book) => (
            <BookItem key={book.id} book={book} onDelete={() => onDelete(book.id)} />
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default BookList;
