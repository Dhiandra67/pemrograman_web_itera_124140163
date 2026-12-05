from marshmallow import Schema, fields, validate


class BookBriefSchema(Schema):
    """Ringkasan buku (dipakai di dalam detail penulis)."""
    id = fields.Integer(dump_only=True)
    title = fields.String(dump_only=True)
    isbn = fields.String(dump_only=True)


class AuthorSchema(Schema):
    """Schema untuk validasi & serialisasi penulis."""
    id = fields.Integer(dump_only=True)
    name = fields.String(required=True, validate=validate.Length(min=2, max=100))
    email = fields.Email(required=True, validate=validate.Length(max=120))
    bio = fields.String(validate=validate.Length(max=1000), allow_none=True)
    is_active = fields.Boolean(dump_only=True)
    created_at = fields.DateTime(dump_only=True)
    updated_at = fields.DateTime(dump_only=True)


class AuthorDetailSchema(AuthorSchema):
    """Detail penulis beserta daftar buku aktifnya (relasi one-to-many)."""
    books = fields.Nested(
        BookBriefSchema, many=True, attribute='active_books', dump_only=True
    )


class AuthorCreateSchema(AuthorSchema):
    """Schema untuk POST."""
    pass


class AuthorUpdateSchema(Schema):
    """Schema untuk PUT parsial (email tidak dapat diubah)."""
    name = fields.String(validate=validate.Length(min=2, max=100))
    bio = fields.String(validate=validate.Length(max=1000), allow_none=True)
