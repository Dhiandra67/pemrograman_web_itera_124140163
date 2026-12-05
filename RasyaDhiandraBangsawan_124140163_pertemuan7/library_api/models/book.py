from sqlalchemy import Column, String, Float, Text, Boolean, Integer, ForeignKey
from sqlalchemy.orm import relationship
from .base import BaseModel


class Book(BaseModel):
    """Buku (sisi 'many' pada relasi one-to-many dengan Author)."""
    __tablename__ = 'books'

    title = Column(String(200), nullable=False, index=True)
    isbn = Column(String(20), unique=True, nullable=False)
    description = Column(Text, nullable=True)
    price = Column(Float, nullable=False)
    published_year = Column(Integer, nullable=True)
    stock = Column(Integer, nullable=False, default=0)
    is_active = Column(Boolean, default=True)

    author_id = Column(Integer, ForeignKey('authors.id'), nullable=False, index=True)
    author = relationship('Author', back_populates='books')

    def __repr__(self):
        return f"<Book(title='{self.title}', isbn='{self.isbn}')>"
