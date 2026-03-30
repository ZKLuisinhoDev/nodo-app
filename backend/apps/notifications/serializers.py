from rest_framework import serializers
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    actor_username = serializers.CharField(source='actor.username', read_only=True, default=None)

    class Meta:
        model = Notification
        fields = [
            'id', 'notification_type', 'title', 'body',
            'action_url', 'is_read', 'actor_username', 'created_at'
        ]
        read_only_fields = [
            'id', 'notification_type', 'title', 'body',
            'action_url', 'actor_username', 'created_at'
        ]
