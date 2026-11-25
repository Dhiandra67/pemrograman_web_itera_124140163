# Praktikum PAW - Pertemuan 6: Pyramid Framework

## Identitas Praktikan

| | |
|---|---|
| Nama Lengkap | Rasya Dhiandra Bangsawan |
| NIM | 124140163 |
| Kelas Praktikum | RA |

## Deskripsi Aplikasi

Aplikasi RESTful API sederhana berbasis **Pyramid** dan **PostgreSQL** (SQLAlchemy ORM + Alembic)
dengan dua modul CRUD:

- **Mahasiswa** (`/api/mahasiswa`)
- **Matakuliah** (`/api/matakuliah`) - tugas pertemuan 6

Atribut Matakuliah: `id`, `kode_mk` (unik), `nama_mk`, `sks`, `semester`.
Field `sks` dan `semester` harus berupa integer lebih dari 0.

| Method | Endpoint | Keterangan | Status |
|---|---|---|---|
| GET | `/api/matakuliah` | Daftar semua mata kuliah | 200 |
| GET | `/api/matakuliah/{id}` | Detail mata kuliah | 200 / 404 |
| POST | `/api/matakuliah` | Tambah mata kuliah | 200 / 400 |
| PUT | `/api/matakuliah/{id}` | Ubah mata kuliah | 200 / 400 / 404 |
| DELETE | `/api/matakuliah/{id}` | Hapus mata kuliah | 200 / 404 |

Endpoint `/api/mahasiswa` memiliki pola yang sama.

## Instalasi & Menjalankan

### 1. Virtual environment & dependensi

```bash
python -m venv venv
# Linux/macOS : source venv/bin/activate
# Windows     : venv\Scripts\activate
pip install --upgrade pip setuptools
pip install -e .
```

### 2. Siapkan database PostgreSQL

```sql
CREATE DATABASE pyramid_mahasiswa;
CREATE USER pyramid_user WITH ENCRYPTED PASSWORD 'pyramid_pass';
GRANT ALL PRIVILEGES ON DATABASE pyramid_mahasiswa TO pyramid_user;
\c pyramid_mahasiswa
GRANT ALL ON SCHEMA public TO pyramid_user;
```

Connection string ada di `development.ini`:
`postgresql+psycopg2://pyramid_user:pyramid_pass@localhost:5432/pyramid_mahasiswa`

### 3. Migrasi database (Alembic)

File migrasi sudah tersedia di `pyramid_mahasiswa/alembic/versions/`. Cukup jalankan:

```bash
python -m alembic -c development.ini upgrade head
```

(Membuat revisi baru: `alembic -c development.ini revision --autogenerate -m "create matakuliah table"`)

### 4. Seeding data awal

```bash
python -m pyramid_mahasiswa.scripts.initialize_db development.ini
```

### 5. Jalankan server

```bash
python -m pyramid.scripts.pserve development.ini --reload
```

Server berjalan di http://localhost:6543

## Pengujian dengan cURL

```bash
# 1. GET semua
curl -X GET http://localhost:6543/api/matakuliah

# 2. GET detail
curl -X GET http://localhost:6543/api/matakuliah/1

# 3. POST (berhasil)
curl -X POST http://localhost:6543/api/matakuliah -H "Content-Type: application/json" \
  -d '{"kode_mk":"IF3170","nama_mk":"Kecerdasan Buatan","sks":3,"semester":5}'

# 4. POST (gagal 400 - field tidak lengkap)
curl -X POST http://localhost:6543/api/matakuliah -H "Content-Type: application/json" \
  -d '{"nama_mk":"Tanpa Kode","sks":3,"semester":5}'

# 5. POST (gagal 400 - sks bukan integer positif)
curl -X POST http://localhost:6543/api/matakuliah -H "Content-Type: application/json" \
  -d '{"kode_mk":"IF9999","nama_mk":"Uji","sks":0,"semester":-1}'

# 6. PUT
curl -X PUT http://localhost:6543/api/matakuliah/1 -H "Content-Type: application/json" \
  -d '{"nama_mk":"Pemrograman Web Lanjut","sks":4}'

# 7. DELETE
curl -X DELETE http://localhost:6543/api/matakuliah/4

# 8. GET data yang sudah dihapus (404)
curl -X GET http://localhost:6543/api/matakuliah/4
```

## Bukti Pengujian (Screenshot)

### Matakuliah

| Pengujian | Screenshot |
|---|---|
| GET semua matakuliah | ![](screenshots/matakuliah_get_all.png) |
| GET detail matakuliah | ![](screenshots/matakuliah_get_detail.png) |
| POST matakuliah (200) | ![](screenshots/matakuliah_post.png) |
| POST matakuliah tidak lengkap (400) | ![](screenshots/matakuliah_post_400.png) |
| PUT matakuliah | ![](screenshots/matakuliah_put.png) |
| DELETE matakuliah | ![](screenshots/matakuliah_delete.png) |
| GET tidak ditemukan (404) | ![](screenshots/matakuliah_get_404.png) |

### Mahasiswa

| Pengujian | Screenshot |
|---|---|
| GET semua mahasiswa | ![](screenshots/mahasiswa_get_all.png) |
| GET detail mahasiswa | ![](screenshots/mahasiswa_get_detail.png) |
| POST mahasiswa | ![](screenshots/mahasiswa_post.png) |
| PUT mahasiswa | ![](screenshots/mahasiswa_put.png) |
| DELETE mahasiswa | ![](screenshots/mahasiswa_delete.png) |
