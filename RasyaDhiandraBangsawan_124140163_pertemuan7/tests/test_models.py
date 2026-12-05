from library_api.models.author import Author
from library_api.models.book import Book


def test_author_model_defaults(dbsession):
    author = Author(name='Penulis Uji', email='uji@example.com')
    dbsession.add(author)
    dbsession.flush()

    assert author.id is not None
    assert author.created_at is not None
    assert author.is_active is True


def test_author_book_relationship(dbsession):
    author = Author(name='Penulis Uji', email='rel@example.com')
    dbsession.add(author)
    dbsession.flush()

    book = Book(title='Buku Uji', isbn='1234567890', price=10.5, author_id=author.id)
    dbsession.add(book)
    dbsession.flush()
    dbsession.refresh(author)

    assert book.author is author
    assert author.books == [book]
    assert book.is_active is True
