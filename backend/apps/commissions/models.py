from django.db import models
from django.conf import settings
from apps.campaigns.models import Campaign
from apps.core.fields import EncryptedCharField, EncryptedTextField

class Commission(models.Model):
    name = EncryptedCharField()
    description = EncryptedTextField(blank=True)
    campaign = models.ForeignKey(Campaign, on_delete=models.CASCADE, related_name='commissions')
    coordinator = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.SET_NULL, null=True, related_name='coordinated_commissions')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Commission'
        verbose_name_plural = 'Commissions'

    def __str__(self):
        return f"{self.name} - {self.campaign.name}"

class Membership(models.Model):
    class RoleChoices(models.TextChoices):
        COORDINATOR = 'COORDINATOR', 'Coordinator'
        MEMBER = 'MEMBER', 'Member'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='memberships')
    commission = models.ForeignKey(Commission, on_delete=models.CASCADE, related_name='members')
    role = models.CharField(max_length=20, choices=RoleChoices.choices, default=RoleChoices.MEMBER)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'commission')

    def __str__(self):
        return f"{self.user.username} - {self.commission.name} ({self.role})"
