import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, NavLink } from 'react-router-dom';
import AuthorListPage from './pages/AuthorListPage';
import AuthorDetailPage from './pages/AuthorDetailPage';
import AuthorFormPage from './pages/AuthorFormPage';
import BookListPage from './pages/BookListPage';
import BookDetailPage from './pages/BookDetailPage';
import BookFormPage from './pages/BookFormPage';

const navClass = ({ isActive }) =>
  `px-3 py-2 rounded ${
    isActive ? 'bg-blue-100 text-blue-700 font-semibold' : 'text-gray-600 hover:text-gray-900'
  }`;

const App = () => {
  return (
    <Router>
      <div className="min-h-screen bg-gray-100">
        <header className="bg-white shadow">
          <div className="container mx-auto px-4 py-4 flex items-center justify-between">
            <h1 className="text-xl font-semibold text-gray-900">Library Management</h1>
            <nav className="space-x-2">
              <NavLink to="/authors" className={navClass}>Authors</NavLink>
              <NavLink to="/books" className={navClass}>Books</NavLink>
            </nav>
          </div>
        </header>
        <main className="container mx-auto py-6">
          <Routes>
            <Route path="/" element={<Navigate to="/books" replace />} />

            <Route path="/authors" element={<AuthorListPage />} />
            <Route path="/authors/new" element={<AuthorFormPage />} />
            <Route path="/authors/:id" element={<AuthorDetailPage />} />
            <Route path="/authors/:id/edit" element={<AuthorFormPage />} />

            <Route path="/books" element={<BookListPage />} />
            <Route path="/books/new" element={<BookFormPage />} />
            <Route path="/books/:id" element={<BookDetailPage />} />
            <Route path="/books/:id/edit" element={<BookFormPage />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
};

export default App;
