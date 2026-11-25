import datetime

from pyramid.httpexceptions import (
    HTTPBadRequest,
    HTTPNotFound,
)
from pyramid.view import view_config

from ..models import Mahasiswa


def _not_found(mahasiswa_id):
    return HTTPNotFound(json_body={
        'error': f'Mahasiswa dengan ID {mahasiswa_id} tidak ditemukan'})


# 1. READ ALL
@view_config(route_name='mahasiswa_list', renderer='json')
def mahasiswa_list(request):
    mahasiswas = request.dbsession.query(Mahasiswa).order_by(
        Mahasiswa.id.asc()).all()
    return {'mahasiswas': [m.to_dict() for m in mahasiswas]}


# 2. READ ONE
@view_config(route_name='mahasiswa_detail', renderer='json')
def mahasiswa_detail(request):
    mahasiswa_id = request.matchdict['id']
    mahasiswa = request.dbsession.query(Mahasiswa).filter_by(
        id=mahasiswa_id).first()
    if mahasiswa is None:
        return _not_found(mahasiswa_id)
    return {'mahasiswa': mahasiswa.to_dict()}


# 3. CREATE
@view_config(route_name='mahasiswa_add', request_method='POST',
             renderer='json')
def mahasiswa_add(request):
    try:
        json_data = request.json_body
    except ValueError:
        return HTTPBadRequest(json_body={'error': 'Body harus berupa JSON'})

    for field in ['nim', 'nama', 'jurusan']:
        if not json_data.get(field):
            return HTTPBadRequest(
                json_body={'error': f'Field {field} wajib diisi!'})

    tanggal_lahir = None
    if json_data.get('tanggal_lahir'):
        try:
            tanggal_lahir = datetime.date.fromisoformat(
                json_data['tanggal_lahir'])
        except ValueError:
            return HTTPBadRequest(json_body={
                'error': 'Format tanggal lahir tidak valid. '
                         'Gunakan format YYYY-MM-DD'})

    dbsession = request.dbsession
    if dbsession.query(Mahasiswa).filter_by(nim=json_data['nim']).first():
        return HTTPBadRequest(json_body={'error': 'NIM sudah terdaftar'})

    mahasiswa = Mahasiswa(
        nim=json_data['nim'],
        nama=json_data['nama'],
        jurusan=json_data['jurusan'],
        tanggal_lahir=tanggal_lahir,
        alamat=json_data.get('alamat'),
    )
    dbsession.add(mahasiswa)
    dbsession.flush()  # agar id dari autoincrement terisi
    return {'success': True, 'mahasiswa': mahasiswa.to_dict()}


# 4. UPDATE
@view_config(route_name='mahasiswa_update', request_method='PUT',
             renderer='json')
def mahasiswa_update(request):
    dbsession = request.dbsession
    mahasiswa_id = request.matchdict['id']
    mahasiswa = dbsession.query(Mahasiswa).filter_by(id=mahasiswa_id).first()
    if mahasiswa is None:
        return _not_found(mahasiswa_id)

    try:
        json_data = request.json_body
    except ValueError:
        return HTTPBadRequest(json_body={'error': 'Body harus berupa JSON'})

    if 'tanggal_lahir' in json_data:
        if json_data['tanggal_lahir']:
            try:
                mahasiswa.tanggal_lahir = datetime.date.fromisoformat(
                    json_data['tanggal_lahir'])
            except ValueError:
                return HTTPBadRequest(json_body={
                    'error': 'Format tanggal lahir tidak valid. '
                             'Gunakan format YYYY-MM-DD'})
        else:
            mahasiswa.tanggal_lahir = None

    for field in ['nim', 'nama', 'jurusan', 'alamat']:
        if field in json_data:
            setattr(mahasiswa, field, json_data[field])

    return {'success': True, 'mahasiswa': mahasiswa.to_dict()}


# 5. DELETE
@view_config(route_name='mahasiswa_delete', request_method='DELETE',
             renderer='json')
def mahasiswa_delete(request):
    dbsession = request.dbsession
    mahasiswa_id = request.matchdict['id']
    mahasiswa = dbsession.query(Mahasiswa).filter_by(id=mahasiswa_id).first()
    if mahasiswa is None:
        return _not_found(mahasiswa_id)

    dbsession.delete(mahasiswa)
    return {
        'success': True,
        'message': f'Mahasiswa dengan ID {mahasiswa_id} berhasil dihapus',
    }
