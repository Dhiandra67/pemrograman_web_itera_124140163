from pyramid.httpexceptions import (
    HTTPBadRequest,
    HTTPNotFound,
)
from pyramid.view import view_config

from ..models import Matakuliah


def _not_found(mk_id):
    return HTTPNotFound(json_body={
        'error': f'Matakuliah dengan ID {mk_id} tidak ditemukan'})


def _bad_request(message):
    return HTTPBadRequest(json_body={'error': message})


def _is_positive_int(value):
    """True jika value integer > 0 (bool tidak dihitung)."""
    return (isinstance(value, int) and not isinstance(value, bool)
            and value > 0)


def _validate_int_fields(data, fields):
    """Kembalikan pesan error jika sks/semester bukan integer positif."""
    for field in fields:
        if field in data and not _is_positive_int(data[field]):
            return f'Field {field} harus berupa integer lebih dari 0'
    return None


# 1. READ ALL
@view_config(route_name='matakuliah_list', renderer='json')
def matakuliah_list(request):
    items = request.dbsession.query(Matakuliah).order_by(
        Matakuliah.id.asc()).all()
    return {'matakuliah': [m.to_dict() for m in items]}


# 2. READ ONE
@view_config(route_name='matakuliah_detail', renderer='json')
def matakuliah_detail(request):
    mk_id = request.matchdict['id']
    mk = request.dbsession.query(Matakuliah).filter_by(id=mk_id).first()
    if mk is None:
        return _not_found(mk_id)
    return {'matakuliah': mk.to_dict()}


# 3. CREATE
@view_config(route_name='matakuliah_add', request_method='POST',
             renderer='json')
def matakuliah_add(request):
    try:
        data = request.json_body
    except ValueError:
        return _bad_request('Body harus berupa JSON')

    for field in ['kode_mk', 'nama_mk', 'sks', 'semester']:
        if field not in data or data[field] in (None, ''):
            return _bad_request(f'Field {field} wajib diisi!')

    error = _validate_int_fields(data, ['sks', 'semester'])
    if error:
        return _bad_request(error)

    dbsession = request.dbsession
    if dbsession.query(Matakuliah).filter_by(kode_mk=data['kode_mk']).first():
        return _bad_request('Kode matakuliah sudah terdaftar')

    mk = Matakuliah(
        kode_mk=data['kode_mk'],
        nama_mk=data['nama_mk'],
        sks=data['sks'],
        semester=data['semester'],
    )
    dbsession.add(mk)
    dbsession.flush()  # agar id dari autoincrement terisi
    return {'success': True, 'matakuliah': mk.to_dict()}


# 4. UPDATE
@view_config(route_name='matakuliah_update', request_method='PUT',
             renderer='json')
def matakuliah_update(request):
    dbsession = request.dbsession
    mk_id = request.matchdict['id']
    mk = dbsession.query(Matakuliah).filter_by(id=mk_id).first()
    if mk is None:
        return _not_found(mk_id)

    try:
        data = request.json_body
    except ValueError:
        return _bad_request('Body harus berupa JSON')

    for field in ['kode_mk', 'nama_mk']:
        if field in data and not data[field]:
            return _bad_request(f'Field {field} tidak boleh kosong')

    error = _validate_int_fields(data, ['sks', 'semester'])
    if error:
        return _bad_request(error)

    if 'kode_mk' in data and data['kode_mk'] != mk.kode_mk:
        exists = dbsession.query(Matakuliah).filter_by(
            kode_mk=data['kode_mk']).first()
        if exists:
            return _bad_request('Kode matakuliah sudah terdaftar')

    for field in ['kode_mk', 'nama_mk', 'sks', 'semester']:
        if field in data:
            setattr(mk, field, data[field])

    return {'success': True, 'matakuliah': mk.to_dict()}


# 5. DELETE
@view_config(route_name='matakuliah_delete', request_method='DELETE',
             renderer='json')
def matakuliah_delete(request):
    dbsession = request.dbsession
    mk_id = request.matchdict['id']
    mk = dbsession.query(Matakuliah).filter_by(id=mk_id).first()
    if mk is None:
        return _not_found(mk_id)

    dbsession.delete(mk)
    return {
        'success': True,
        'message': f'Matakuliah dengan ID {mk_id} berhasil dihapus',
    }
