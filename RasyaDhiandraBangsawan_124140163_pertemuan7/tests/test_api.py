"""Pengujian endpoint REST API (Authors & Books)."""

AUTHOR = {'name': 'Andrea Hirata', 'email': 'andrea@example.com', 'bio': 'Novelis'}


def _book(author_id, **overrides):
    data = {
        'title': 'Laskar Pelangi',
        'isbn': '9789793062792',
        'price': 89000,
        'published_year': 2005,
        'stock': 5,
        'author_id': author_id,
    }
    data.update(overrides)
    return data


def _create_author(testapp, **overrides):
    res = testapp.post_json('/api/v1/authors', {**AUTHOR, **overrides}, status=201)
    return res.json


# ---------- Authors ----------
def test_create_and_list_authors(testapp):
    created = _create_author(testapp)
    assert created['id'] is not None
    assert created['is_active'] is True

    res = testapp.get('/api/v1/authors', status=200)
    assert [a['email'] for a in res.json] == [AUTHOR['email']]


def test_create_author_validation_and_duplicate_email(testapp):
    res = testapp.post_json(
        '/api/v1/authors', {'name': 'A', 'email': 'bukan-email'}, status=400
    )
    assert 'name' in res.json['errors']
    assert 'email' in res.json['errors']

    _create_author(testapp)
    res = testapp.post_json('/api/v1/authors', AUTHOR, status=400)
    assert 'email' in res.json['errors']


def test_update_author(testapp):
    author = _create_author(testapp)
    res = testapp.put_json(
        f"/api/v1/authors/{author['id']}", {'name': 'Nama Baru'}, status=200
    )
    assert res.json['name'] == 'Nama Baru'
    assert res.json['email'] == AUTHOR['email']


def test_get_author_not_found(testapp):
    testapp.get('/api/v1/authors/9999', status=404)


# ---------- Books ----------
def test_create_book_and_get_detail_with_author(testapp):
    author = _create_author(testapp)
    res = testapp.post_json('/api/v1/books', _book(author['id']), status=201)
    book = res.json
    assert book['author']['id'] == author['id']

    res = testapp.get(f"/api/v1/books/{book['id']}", status=200)
    assert res.json['title'] == 'Laskar Pelangi'
    assert res.json['author']['name'] == AUTHOR['name']


def test_create_book_requires_existing_author(testapp):
    res = testapp.post_json('/api/v1/books', _book(9999), status=400)
    assert 'author_id' in res.json['errors']


def test_create_book_duplicate_isbn_and_validation(testapp):
    author = _create_author(testapp)
    testapp.post_json('/api/v1/books', _book(author['id']), status=201)

    res = testapp.post_json('/api/v1/books', _book(author['id']), status=400)
    assert 'isbn' in res.json['errors']

    res = testapp.post_json(
        '/api/v1/books', _book(author['id'], isbn='9780000000001', price=-5),
        status=400,
    )
    assert 'price' in res.json['errors']


def test_list_books_filtered_by_author_and_nested_route(testapp):
    a1 = _create_author(testapp)
    a2 = _create_author(testapp, name='Tere Liye', email='tere@example.com')
    testapp.post_json('/api/v1/books', _book(a1['id']), status=201)
    testapp.post_json(
        '/api/v1/books', _book(a2['id'], isbn='9786020332956', title='Bumi'),
        status=201,
    )

    assert len(testapp.get('/api/v1/books').json) == 2
    res = testapp.get(f"/api/v1/books?author_id={a2['id']}")
    assert [b['title'] for b in res.json] == ['Bumi']

    res = testapp.get(f"/api/v1/authors/{a1['id']}/books")
    assert [b['title'] for b in res.json] == ['Laskar Pelangi']

    detail = testapp.get(f"/api/v1/authors/{a1['id']}").json
    assert [b['title'] for b in detail['books']] == ['Laskar Pelangi']


def test_update_book(testapp):
    author = _create_author(testapp)
    book = testapp.post_json('/api/v1/books', _book(author['id']), status=201).json
    res = testapp.put_json(
        f"/api/v1/books/{book['id']}", {'price': 99000, 'stock': 20}, status=200
    )
    assert res.json['price'] == 99000
    assert res.json['stock'] == 20
    assert res.json['isbn'] == book['isbn']


def test_delete_book_is_soft_delete(testapp):
    author = _create_author(testapp)
    book = testapp.post_json('/api/v1/books', _book(author['id']), status=201).json

    testapp.delete(f"/api/v1/books/{book['id']}", status=204)
    testapp.get(f"/api/v1/books/{book['id']}", status=404)
    assert testapp.get('/api/v1/books').json == []


def test_delete_author_with_active_books_is_rejected(testapp):
    author = _create_author(testapp)
    book = testapp.post_json('/api/v1/books', _book(author['id']), status=201).json

    testapp.delete(f"/api/v1/authors/{author['id']}", status=409)

    testapp.delete(f"/api/v1/books/{book['id']}", status=204)
    testapp.delete(f"/api/v1/authors/{author['id']}", status=204)
    testapp.get(f"/api/v1/authors/{author['id']}", status=404)
