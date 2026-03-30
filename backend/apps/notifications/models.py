from django.db import models
from django.conf import settings
from django.contrib.contenttypes.fields import GenericForeignKey
from django.contrib.contenttypes.models import ContentType


class Notification(models.Model):
    """
    In-app notification system for NODO Hunter.
    
    Types:
        TASK_ASSIGNED    — A task was assigned to the user
        TASK_STATUS      — A task the user owns changed status
        MEMBER_ADDED     — The user was added to a commission
        COMMISSION_NEW   — A new commission was created in the campaign
        CREDENTIAL_EXPIRY — The user's access is about to expire
        GENERAL          — Generic system message
    """

    class NotificationType(models.TextChoices):
        TASK_ASSIGNED     = 'TASK_ASSIGNED',     'Tarea asignada'
        TASK_STATUS       = 'TASK_STATUS',       'Tarea actualizada'
        MEMBER_ADDED      = 'MEMBER_ADDED',      'Sumado a comisión'
        COMMISSION_NEW    = 'COMMISSION_NEW',    'Nueva comisión'
        CREDENTIAL_EXPIRY = 'CREDENTIAL_EXPIRY', 'Credenciales por expirar'
        GENERAL           = 'GENERAL',           'General'

    # Who receives the notification
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications'
    )

    # Who triggered it (optional — system notifications have no actor)
    actor = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='triggered_notifications'
    )

    notification_type = models.CharField(
        max_length=30,
        choices=NotificationType.choices,
        default=NotificationType.GENERAL,
        db_index=True
    )

    # Short headline shown in the bell dropdown
    title = models.CharField(max_length=255)

    # Full detail (shown when expanded)
    body = models.TextField(blank=True)

    # Optional deep-link target (e.g. /2/commissions/5)
    action_url = models.CharField(max_length=255, blank=True)

    is_read = models.BooleanField(default=False, db_index=True)

    # Generic FK — link this notification to ANY model (Task, Commission, Campaign…)
    content_type = models.ForeignKey(
        ContentType,
        on_delete=models.SET_NULL,
        null=True,
        blank=True
    )
    object_id = models.PositiveIntegerField(null=True, blank=True)
    target = GenericForeignKey('content_type', 'object_id')

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name = 'Notification'
        verbose_name_plural = 'Notifications'

    def __str__(self):
        return f"[{self.notification_type}] → {self.recipient.username}: {self.title}"


# ─── Helper factory ───────────────────────────────────────────────────────────
def create_notification(recipient, title, notification_type=Notification.NotificationType.GENERAL,
                        body="", actor=None, target=None, action_url=""):
    """
    Convenience function to create a Notification from anywhere in the codebase.

    Usage:
        from apps.notifications.models import create_notification, Notification

        create_notification(
            recipient=user,
            title="Te asignaron la tarea 'Diseñar encabezado'",
            notification_type=Notification.NotificationType.TASK_ASSIGNED,
            body="La tarea está en la comisión 'Equipo Digital'.",
            actor=request.user,
            target=task,
            action_url=f"/{campaign_id}/commissions/{commission_id}"
        )
    """
    if hasattr(recipient, '__iter__'):
        # Accept a queryset or list of users
        return [
            Notification.objects.create(
                recipient=r, actor=actor, notification_type=notification_type,
                title=title, body=body, action_url=action_url,
                content_type=ContentType.objects.get_for_model(target) if target else None,
                object_id=target.pk if target else None,
            )
            for r in recipient
        ]
    return Notification.objects.create(
        recipient=recipient, actor=actor, notification_type=notification_type,
        title=title, body=body, action_url=action_url,
        content_type=ContentType.objects.get_for_model(target) if target else None,
        object_id=target.pk if target else None,
    )
