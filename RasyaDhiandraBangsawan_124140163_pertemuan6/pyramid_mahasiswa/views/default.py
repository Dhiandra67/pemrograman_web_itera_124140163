from pyramid.view import view_config


@view_config(route_name='home', renderer='json')
def home(request):
    """Halaman awal: daftar endpoint yang tersedia."""
    return {
        'message': 'RESTful API Pyramid - Mahasiswa & Matakuliah',
        'endpoints': ['/api/mahasiswa', '/api/matakuliah'],
    }
