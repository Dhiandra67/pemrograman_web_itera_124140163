from pyramid.httpexceptions import HTTPNotFound, HTTPBadRequest, HTTPNoContent
from pyramid.view import view_config

from ..schemas.book import BookSchema, BookCreateSchema, BookUpdateSchema
from ..services.author import AuthorService
from ..services.book import BookService
from .utils import get_json_payload, load_or_400


def _get_book_or_404(request):
    book_id = int(request.matchdict['id'])
    book = BookService.get_book_by_id(request.dbsession, book_id)
    if book is None or not book.is_active:
        raise HTTPNotFound(json={'error': 'Book not found'})
    return book


def _ensure_author_exists(request, author_id):
    if AuthorService.get_active_author(request.dbsession, author_id) is None:
        raise HTTPBadRequest(json={'errors': {'author_id': ['Author not found']}})


@view_config(route_name='api_v1.books', request_method='GET', renderer='json')
def get_books(request):
    """Daftar buku aktif. Filter opsional: ?author_id=1"""
    raw = request.params.get('author_id')
    author_id = None
    if raw is not None:
        try:
            author_id = int(raw)
        except ValueError:
            raise HTTPBadRequest(
                json={'errors': {'author_id': ['Must be an integer']}}
            )
    books = BookService.get_all_books(request.dbsession, author_id=author_id)
    return BookSchema(many=True).dump(books)


@view_config(route_name='api_v1.books', request_method='POST', renderer='json')
def create_book(request):
    """Buat buku baru (author_id harus merujuk penulis aktif)."""
    data = load_or_400(BookCreateSchema(), get_json_payload(request))
    _ensure_author_exists(request, data['author_id'])

    if BookService.get_book_by_isbn(request.dbsession, data['isbn']):
        raise HTTPBadRequest(
            json={'errors': {'isbn': ['Book with this ISBN already exists']}}
        )

    book = BookService.create_book(request.dbsession, data)
    request.response.status = 201
    return BookSchema().dump(book)


@view_config(route_name='api_v1.book', request_method='GET', renderer='json')
def get_book(request):
    """Detail buku beserta ringkasan penulisnya."""
    return BookSchema().dump(_get_book_or_404(request))


@view_config(route_name='api_v1.book', request_method='PUT', renderer='json')
def update_book(request):
    """Update parsial buku."""
    book = _get_book_or_404(request)
    data = load_or_400(BookUpdateSchema(), get_json_payload(request))
    if 'author_id' in data:
        _ensure_author_exists(request, data['author_id'])
    updated = BookService.update_book(request.dbsession, book, data)
    return BookSchema().dump(updated)


@view_config(route_name='api_v1.book', request_method='DELETE')
def delete_book(request):
    """Soft delete buku."""
    book = _get_book_or_404(request)
    BookService.delete_book(request.dbsession, book)
    return HTTPNoContent()
