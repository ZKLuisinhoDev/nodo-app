import base64
import hashlib
from cryptography.fernet import Fernet
from django.conf import settings
from django.db import models

class EncryptedFieldMixin:
    """Mixin to handle encryption and decryption for Django model fields."""
    
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        # Generate a Fernet-compatible key from SECRET_KEY
        key = base64.urlsafe_b64encode(hashlib.sha256(settings.SECRET_KEY.encode()).digest())
        self.fernet = Fernet(key)

    def get_prep_value(self, value):
        if value is None:
            return value
        # Encrypt before saving to DB
        return self.fernet.encrypt(str(value).encode()).decode()

    def from_db_value(self, value, expression, connection):
        if value is None:
            return value
        try:
            # Decrypt when reading from DB
            return self.fernet.decrypt(value.encode()).decode()
        except Exception:
            # Fallback for old/unencrypted data
            return value

    def to_python(self, value):
        if value is None or not isinstance(value, str):
            return value
        try:
            # Decrypt if it looks like encrypted data
            return self.fernet.decrypt(value.encode()).decode()
        except Exception:
            return value

class EncryptedCharField(EncryptedFieldMixin, models.TextField):
    """
    Encrypted version of CharField. We use TextField in DB because 
    encrypted output is much longer than input.
    """
    description = "A CharField that is encrypted in the database."

class EncryptedTextField(EncryptedFieldMixin, models.TextField):
    """Encrypted version of TextField."""
    description = "A TextField that is encrypted in the database."
