import transaction
from pyramid.paster import get_appsettings, setup_logging
from sqlalchemy import engine_from_config

from ..models import get_database_url, get_session_factory, get_tm_session
from ..models.author import Author
from ..models.book import Book


def main():
    config_uri = 'development.ini'
    setup_logging(config_uri)
    settings = get_appsettings(config_uri)
    settings['sqlalchemy.url'] = get_database_url()

    engine = engine_from_config(settings, 'sqlalchemy.')
    session_factory = get_session_factory(engine)

    with transaction.manager:
        dbsession = get_tm_session(session_factory, transaction.manager)

        authors = {}
        for name, email, bio in [
            ('Andrea Hirata', 'andrea@example.com', 'Penulis Laskar Pelangi'),
            ('Tere Liye', 'tere@example.com', 'Penulis novel populer Indonesia'),
        ]:
            author = dbsession.query(Author).filter_by(email=email).first()
            if not author:
                author = Author(name=name, email=email, bio=bio)
                dbsession.add(author)
                dbsession.flush()
            authors[email] = author

        for title, isbn, price, year, stock, email in [
            ('Laskar Pelangi', '9789793062792', 89000, 2005, 10, 'andrea@example.com'),
            ('Sang Pemimpi', '9789793062921', 85000, 2006, 7, 'andrea@example.com'),
            ('Bumi', '9786020332956', 95000, 2014, 12, 'tere@example.com'),
        ]:
            if not dbsession.query(Book).filter_by(isbn=isbn).first():
                dbsession.add(Book(
                    title=title, isbn=isbn, price=price,
                    published_year=year, stock=stock,
                    author_id=authors[email].id,
                ))


if __name__ == '__main__':
    main()
