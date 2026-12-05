from pyramid.httpexceptions import HTTPNotFound, HTTPBadRequest, HTTPNoContent, HTTPConflict
from pyramid.view import view_config

from ..schemas.author import (
    AuthorSchema,
    AuthorDetailSchema,
    AuthorCreateSchema,
    AuthorUpdateSchema,
)
from ..schemas.book import BookSchema
from ..services.author import AuthorService
from ..services.book import BookService
from .utils import get_json_payload, load_or_400


def _get_author_or_404(request):
    author_id = int(request.matchdict['id'])
    author = AuthorService.get_active_author(request.dbsession, author_id)
    if author is None:
        raise HTTPNotFound(json={'error': 'Author not found'})
    return author


@view_config(route_name='api_v1.authors', request_method='GET', renderer='json')
def get_authors(request):
    """Daftar semua penulis aktif."""
    authors = AuthorService.get_all_authors(request.dbsession)
    return AuthorSchema(many=True).dump(authors)


@view_config(route_name='api_v1.authors', request_method='POST', renderer='json')
def create_author(request):
    """Buat penulis baru."""
    data = load_or_400(AuthorCreateSchema(), get_json_payload(request))

    if AuthorService.get_author_by_email(request.dbsession, data['email']):
        raise HTTPBadRequest(
            json={'errors': {'email': ['Author with this email already exists']}}
        )

    author = AuthorService.create_author(request.dbsession, data)
    request.response.status = 201
    return AuthorSchema().dump(author)


@view_config(route_name='api_v1.author', request_method='GET', renderer='json')
def get_author(request):
    """Detail penulis beserta daftar bukunya."""
    return AuthorDetailSchema().dump(_get_author_or_404(request))


@view_config(route_name='api_v1.author', request_method='PUT', renderer='json')
def update_author(request):
    """Update parsial penulis."""
    author = _get_author_or_404(request)
    data = load_or_400(AuthorUpdateSchema(), get_json_payload(request))
    updated = AuthorService.update_author(request.dbsession, author, data)
    return AuthorSchema().dump(updated)


@view_config(route_name='api_v1.author', request_method='DELETE')
def delete_author(request):
    """Soft delete penulis (ditolak jika masih memiliki buku aktif)."""
    author = _get_author_or_404(request)
    if AuthorService.has_active_books(request.dbsession, author):
        raise HTTPConflict(
            json={'error': 'Cannot delete author who still has active books'}
        )
    AuthorService.delete_author(request.dbsession, author)
    return HTTPNoContent()


@view_config(route_name='api_v1.author_books', request_method='GET', renderer='json')
def get_author_books(request):
    """Daftar buku milik satu penulis."""
    author = _get_author_or_404(request)
    books = BookService.get_all_books(request.dbsession, author_id=author.id)
    return BookSchema(many=True).dump(books)
