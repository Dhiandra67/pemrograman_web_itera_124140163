from marshmallow import ValidationError
from pyramid.httpexceptions import HTTPBadRequest


def get_json_payload(request):
    """Baca JSON body, atau lempar 400 jika tidak valid."""
    try:
        return request.json_body
    except ValueError:
        raise HTTPBadRequest(json={'errors': {'body': ['Invalid JSON payload']}})


def load_or_400(schema, payload):
    """Validasi payload dengan schema Marshmallow, atau lempar 400."""
    try:
        return schema.load(payload)
    except ValidationError as err:
        raise HTTPBadRequest(json={'errors': err.messages})
