from django.db import models
from django.conf import settings
from apps.core.fields import EncryptedCharField, EncryptedTextField

class CampaignMembership(models.Model):
    class RoleChoices(models.TextChoices):
        COORDINATOR = 'COORDINATOR', 'Coordinador'
        MEMBER      = 'MEMBER',      'Integrante'

    campaign  = models.ForeignKey('Campaign', on_delete=models.CASCADE, related_name='campaign_memberships')
    user      = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='campaign_memberships')
    role      = models.CharField(max_length=20, choices=RoleChoices.choices, default=RoleChoices.MEMBER)
    joined_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('campaign', 'user')

class Campaign(models.Model):
    name = EncryptedCharField()
    description = EncryptedTextField(blank=True)
    created_by = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='campaigns_created')
    members = models.ManyToManyField(
        settings.AUTH_USER_MODEL,
        through='CampaignMembership',
        related_name='campaigns_joined',
        blank=True
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Campaign'
        verbose_name_plural = 'Campaigns'
        ordering = ['-created_at']

    def __str__(self):
        return self.name
