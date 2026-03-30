from rest_framework import serializers
from .models import Task
from apps.users.serializers import UserSerializer

class TaskSerializer(serializers.ModelSerializer):
    assigned_user = UserSerializer(source='assigned_to', read_only=True)

    class Meta:
        model = Task
        fields = ['id', 'title', 'description', 'commission', 'assigned_to', 'assigned_user', 'status', 'due_date', 'created_at']

    def validate(self, attrs):
        request = self.context.get('request')
        if not request:
            return attrs

        if request.method in ['PATCH', 'PUT']:
            task = self.instance
            # If user is only assigned but not coordinator, they can only update status
            if task.assigned_to == request.user and task.commission.coordinator != request.user:
                allowed_fields = {'status'}
                updated_fields = set(attrs.keys())
                if not updated_fields.issubset(allowed_fields):
                    raise serializers.ValidationError("Assigned members can only update task status.")
        return attrs
