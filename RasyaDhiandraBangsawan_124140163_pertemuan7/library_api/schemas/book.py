from marshmallow import Schema, fields, validate


class AuthorBriefSchema(Schema):
    """Ringkasan penulis (dipakai di dalam detail buku)."""
    id = fields.Integer(dump_only=True)
    name = fields.String(dump_only=True)
    email = fields.String(dump_only=True)


class BookSchema(Schema):
    """Schema untuk validasi & serialisasi buku."""
    id = fields.Integer(dump_only=True)
    title = fields.String(required=True, validate=validate.Length(min=2, max=200))
    isbn = fields.String(required=True, validate=validate.Length(min=10, max=20))
    description = fields.String(validate=validate.Length(max=1000), allow_none=True)
    price = fields.Float(required=True, validate=validate.Range(min=0.01))
    published_year = fields.Integer(
        validate=validate.Range(min=1450, max=2100), allow_none=True
    )
    stock = fields.Integer(validate=validate.Range(min=0), load_default=0)
    author_id = fields.Integer(required=True)
    is_active = fields.Boolean(dump_only=True)
    author = fields.Nested(AuthorBriefSchema, dump_only=True)
    created_at = fields.DateTime(dump_only=True)
    updated_at = fields.DateTime(dump_only=True)


class BookCreateSchema(BookSchema):
    """Schema untuk POST."""
    pass


class BookUpdateSchema(Schema):
    """Schema untuk PUT parsial (isbn tidak dapat diubah)."""
    title = fields.String(validate=validate.Length(min=2, max=200))
    description = fields.String(validate=validate.Length(max=1000), allow_none=True)
    price = fields.Float(validate=validate.Range(min=0.01))
    published_year = fields.Integer(
        validate=validate.Range(min=1450, max=2100), allow_none=True
    )
    stock = fields.Integer(validate=validate.Range(min=0))
    author_id = fields.Integer()
