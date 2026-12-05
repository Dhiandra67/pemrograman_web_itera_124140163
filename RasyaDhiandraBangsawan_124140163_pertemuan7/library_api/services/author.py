from typing import List, Optional
from ..models.author import Author
from ..models.book import Book


class AuthorService:
    """Logika bisnis untuk penulis."""

    @staticmethod
    def get_all_authors(dbsession) -> List[Author]:
        """Ambil semua penulis aktif."""
        return (
            dbsession.query(Author)
            .filter(Author.is_active.is_(True))
            .order_by(Author.id)
            .all()
        )

    @staticmethod
    def get_author_by_id(dbsession, author_id: int) -> Optional[Author]:
        return dbsession.get(Author, author_id)

    @staticmethod
    def get_active_author(dbsession, author_id: int) -> Optional[Author]:
        """Ambil penulis hanya jika masih aktif."""
        author = dbsession.get(Author, author_id)
        if author is None or not author.is_active:
            return None
        return author

    @staticmethod
    def get_author_by_email(dbsession, email: str) -> Optional[Author]:
        return dbsession.query(Author).filter(Author.email == email).first()

    @staticmethod
    def create_author(dbsession, data: dict) -> Author:
        author = Author(**data)
        dbsession.add(author)
        dbsession.flush()
        return author

    @staticmethod
    def update_author(dbsession, author: Author, data: dict) -> Author:
        for field, value in data.items():
            setattr(author, field, value)
        dbsession.add(author)
        dbsession.flush()
        return author

    @staticmethod
    def has_active_books(dbsession, author: Author) -> bool:
        """Aturan bisnis: penulis dengan buku aktif tidak boleh dihapus."""
        return (
            dbsession.query(Book)
            .filter(Book.author_id == author.id, Book.is_active.is_(True))
            .count()
            > 0
        )

    @staticmethod
    def delete_author(dbsession, author: Author) -> None:
        """Soft delete."""
        author.is_active = False
        dbsession.add(author)
        dbsession.flush()
