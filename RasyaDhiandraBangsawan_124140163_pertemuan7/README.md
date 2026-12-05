# LibraryAPI — REST API Manajemen Perpustakaan (Pertemuan 7)

**Nama:** Rasya Dhiandra Bangsawan
**NIM:** 124140163
**Kelas:** RA
**Mata Kuliah:** Pengembangan Aplikasi Web (PAW) 2026/2027 — Teknik Informatika ITERA

## Deskripsi

Backend REST API untuk mengelola **penulis (`Author`)** dan **buku (`Book`)**,
dibangun dengan **Pyramid**, **SQLAlchemy 2.0**, **Alembic**, **Marshmallow**, dan **PostgreSQL**.

Arsitektur berlapis: `Models` → `Schemas` (validasi) → `Services` (logika bisnis) → `Views` (endpoint).

## Relasi Model (One-to-Many)

```
authors (1) ────────< (N) books
  id PK                    id PK
  name                     title
  email (unique)           isbn (unique)
  bio                      description, price, published_year, stock
  is_active                is_active
  created_at/updated_at    author_id  FK -> authors.id
                           created_at/updated_at
```

- Satu `Author` memiliki banyak `Book` (`Author.books`), setiap `Book` milik satu `Author` (`Book.author`).
- Relasi dibuat dengan `ForeignKey('authors.id')` + `relationship(back_populates=...)`.

### Aturan Bisnis (Service Layer)
- Email penulis dan ISBN buku harus unik.
- Buku hanya bisa dibuat/dipindahkan ke penulis yang **ada dan aktif** (`author_id` divalidasi).
- Penulis yang **masih punya buku aktif tidak boleh dihapus** (`409 Conflict`).
- Penghapusan bersifat **soft delete** (`is_active = False`).
- `email` penulis dan `isbn` buku tidak dapat diubah lewat `PUT`.

## Endpoint

| Method | Endpoint | Fungsi | Status |
|---|---|---|---|
| GET | `/api/v1/authors` | Daftar penulis aktif | 200 |
| POST | `/api/v1/authors` | Buat penulis | 201 / 400 |
| GET | `/api/v1/authors/{id}` | Detail penulis + daftar bukunya | 200 / 404 |
| PUT | `/api/v1/authors/{id}` | Update parsial (`name`, `bio`) | 200 / 400 / 404 |
| DELETE | `/api/v1/authors/{id}` | Soft delete penulis | 204 / 404 / 409 |
| GET | `/api/v1/authors/{id}/books` | Daftar buku milik penulis | 200 / 404 |
| GET | `/api/v1/books` | Daftar buku aktif (`?author_id=`) | 200 |
| POST | `/api/v1/books` | Buat buku | 201 / 400 |
| GET | `/api/v1/books/{id}` | Detail buku + penulis | 200 / 404 |
| PUT | `/api/v1/books/{id}` | Update parsial buku | 200 / 400 / 404 |
| DELETE | `/api/v1/books/{id}` | Soft delete buku | 204 / 404 |

## Dokumentasi CRUD

Pengujian dilakukan melalui PowerShell ke server lokal `http://localhost:6543`.
Alur berikut mendokumentasikan operasi pada penulis **Pramoedya Ananta Toer**
dan buku **Bumi Manusia**.

### Create — menambahkan penulis dan buku

Penulis dibuat melalui `POST /api/v1/authors` dengan nama, email, dan bio.
Respons mengembalikan data penulis baru dengan `id: 3`.

![POST penulis Pramoedya Ananta Toer](screenshots/crud/01-create-author.png)

Buku kemudian dibuat melalui `POST /api/v1/books`, dengan `author_id` penulis
tersebut. Respons menunjukkan buku **Bumi Manusia** berhasil dibuat dengan
`id: 4`, harga `120000`, stok `5`, dan tahun terbit `1980`.

![POST buku Bumi Manusia](screenshots/crud/03-create-book.png)

### Read — mengambil detail dan memfilter buku

`GET /api/v1/authors/3` menampilkan detail penulis. Pada saat pertama dibaca,
daftar bukunya masih kosong.

![GET detail penulis](screenshots/crud/02-read-author.png)

Setelah buku dibuat, `GET /api/v1/books?author_id=3` menampilkan buku yang
dimiliki penulis tersebut, termasuk relasi penulisnya.

![GET daftar buku berdasarkan author_id](screenshots/crud/05-read-books-by-author.png)

### Update — mengubah harga dan stok buku

`PUT /api/v1/books/4` digunakan untuk memperbarui harga menjadi `99000` dan
stok menjadi `20`. Field lain, seperti judul dan ISBN, tetap sama.

![PUT untuk memperbarui harga dan stok buku](screenshots/crud/04-update-book.png)

### Delete — menghapus buku dan penulis

Penulis yang masih memiliki buku aktif tidak dapat dihapus. Percobaan
`DELETE /api/v1/authors/3` mengembalikan pesan
`Cannot delete author who still has active books` (HTTP 409 Conflict).

![DELETE penulis ditolak karena masih memiliki buku aktif](screenshots/crud/06-delete-author-blocked.png)

Setelah buku dihapus melalui `DELETE /api/v1/books/4`, penulis dapat dihapus
melalui `DELETE /api/v1/authors/3`. Penghapusan menggunakan soft delete;
permintaan detail berikutnya tidak lagi menemukan penulis tersebut (HTTP 404).

![DELETE buku dan penulis](screenshots/crud/07-delete-book-and-author.png)

![GET penulis setelah dihapus menghasilkan Author not found](screenshots/crud/08-read-deleted-author.png)

## Struktur Proyek

```
library_api/
├── development.ini / testing.ini / pytest.ini / setup.py
├── .env.example  requirements.txt  .gitignore
├── library_api/
│   ├── __init__.py          # app factory, CORS
│   ├── routes.py
│   ├── models/              # meta, base, author, book
│   ├── schemas/             # author, book (Marshmallow)
│   ├── services/            # author, book (logika bisnis)
│   ├── views/               # author, book, cors, default, utils
│   ├── alembic/             # env.py + versions/
│   └── scripts/initialize_db.py
└── tests/                   # conftest, test_models, test_api
```

## Instalasi & Konfigurasi

```bash
python3 -m venv venv
source venv/bin/activate            # Windows: venv\Scripts\activate
pip install -e ".[testing]"
pip install -r requirements.txt

cp .env.example .env                # lalu sesuaikan kredensial PostgreSQL
```

Buat database:

```bash
psql -U postgres -h localhost -c "CREATE DATABASE library_api_db;"
# atau Docker:
docker run --name pg-library-api -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres \
  -e POSTGRES_DB=library_api_db -p 5432:5432 -d postgres:15
```

## Migrasi Alembic

```bash
alembic -c development.ini revision --autogenerate -m "Create author and book models"
alembic -c development.ini upgrade head
psql -U postgres -h localhost -d library_api_db -c "\dt"     # authors, books, alembic_version
```

Seeding data awal (idempoten):

```bash
python -m library_api.scripts.initialize_db
```

## Menjalankan Server

```bash
pserve development.ini
# http://localhost:6543/api/v1/authors
```

Contoh:

```bash
curl -X POST http://localhost:6543/api/v1/authors \
  -H "Content-Type: application/json" \
  -d '{"name":"Pramoedya Ananta Toer","email":"pram@example.com","bio":"Sastrawan"}'

curl -X POST http://localhost:6543/api/v1/books \
  -H "Content-Type: application/json" \
  -d '{"title":"Bumi Manusia","isbn":"9789799731234","price":120000,"published_year":1980,"stock":5,"author_id":3}'

curl http://localhost:6543/api/v1/authors/3
curl "http://localhost:6543/api/v1/books?author_id=3"
curl -X DELETE http://localhost:6543/api/v1/authors/3     # 409 selama masih punya buku aktif
```

## Menjalankan Unit Test

```bash
pytest
```

Test memakai SQLite (`testing.ini`) dan membuat tabel lewat migrasi Alembic, sehingga
database PostgreSQL development tidak tersentuh. Cakupan: model & relasi, CRUD Authors,
CRUD Books, validasi Marshmallow, SKU/ISBN/email duplikat, soft delete, dan aturan 409.

## Frontend React

Frontend untuk mengelola data penulis dan buku dibuat dengan **React 19**,
**Vite**, **React Router**, dan **Tailwind CSS v4**. Aplikasi menggunakan
Fetch API untuk berkomunikasi dengan backend di `http://localhost:6543/api/v1`.

### Fitur

- Melihat daftar, detail, dan formulir tambah/edit untuk penulis maupun buku.
- Menghapus penulis dan buku, dengan pesan kesalahan dari API ditampilkan ke pengguna.
- Melihat daftar buku dari halaman detail penulis dan memfilter buku berdasarkan penulis.
- Memilih penulis dari dropdown saat menambah atau mengedit buku.
- Memvalidasi input form dan menampilkan pesan validasi API, termasuk konflik HTTP 409.

### Tampilan

Halaman Books menampilkan daftar buku beserta penulis, ISBN, harga, stok, dan aksi
edit/hapus. Pengguna juga dapat memfilter buku berdasarkan penulis atau menambahkan
buku baru.

![Halaman Books pada frontend Library Management](screenshots/frontend-books.png)

### Struktur Frontend

```text
frontend/
├── package.json
├── vite.config.js
└── src/
    ├── api/libraryApi.js
    ├── components/
    │   ├── author/  AuthorItem.jsx, AuthorList.jsx
    │   └── book/    BookItem.jsx, BookList.jsx
    ├── pages/
    │   ├── AuthorListPage.jsx, AuthorDetailPage.jsx, AuthorFormPage.jsx
    │   └── BookListPage.jsx, BookDetailPage.jsx, BookFormPage.jsx
    ├── App.jsx
    └── index.css
```

### Menjalankan Frontend

Jalankan backend terlebih dahulu dari direktori proyek:

```bash
pserve development.ini
```

Di terminal lain, jalankan frontend:

```bash
cd frontend
npm install
npm run dev
```

Buka URL yang ditampilkan Vite (default: `http://localhost:5173`). Pemeriksaan
kode dan build produksi dapat dijalankan dari direktori `frontend`:

```bash
npm run lint
npm run build
```
