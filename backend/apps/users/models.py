from django.db import models
from django.contrib.auth.models import AbstractUser

class User(AbstractUser):
    # Field to support time-expiring credentials
    access_expires_at = models.DateTimeField(null=True, blank=True, help_text="User access will be blocked after this date.")
    
    class Meta:
        db_table = 'auth_user'
        verbose_name = 'user'
        verbose_name_plural = 'users'

    @property
    def is_access_valid(self):
        from django.utils import timezone
        if self.access_expires_at:
            return timezone.now() < self.access_expires_at
        return True

    def __str__(self):
        return self.get_full_name() or self.username
