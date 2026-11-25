from setuptools import setup, find_packages

requires = [
    'alembic',
    'plaster_pastedeploy',
    'psycopg2-binary',
    'pyramid',
    'pyramid_retry',
    'pyramid_tm',
    'SQLAlchemy',
    'transaction',
    'waitress',
    'zope.sqlalchemy',
]

setup(
    name='pyramid_mahasiswa',
    version='0.0',
    description='RESTful API Mahasiswa dan Matakuliah (Pyramid)',
    packages=find_packages(),
    include_package_data=True,
    install_requires=requires,
    entry_points={
        'paste.app_factory': [
            'main = pyramid_mahasiswa:main',
        ],
        'console_scripts': [
            'initialize_pyramid_mahasiswa_db = '
            'pyramid_mahasiswa.scripts.initialize_db:main',
        ],
    },
)
