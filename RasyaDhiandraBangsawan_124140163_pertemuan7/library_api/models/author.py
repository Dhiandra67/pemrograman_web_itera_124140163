from sqlalchemy import Column, String, Text, Boolean
from sqlalchemy.orm import relationship
from .base import BaseModel


class Author(BaseModel):
    """Penulis buku (sisi 'one' pada relasi one-to-many)."""
    __tablename__ = 'authors'

    name = Column(String(100), nullable=False, index=True)
    email = Column(String(120), unique=True, nullable=False)
    bio = Column(Text, nullable=True)
    is_active = Column(Boolean, default=True)

    books = relationship('Book', back_populates='author')

    @property
    def active_books(self):
        return [b for b in self.books if b.is_active]

    def __repr__(self):
        return f"<Author(name='{self.name}', email='{self.email}')>"
