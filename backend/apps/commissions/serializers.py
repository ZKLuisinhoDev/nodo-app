from rest_framework import serializers
from .models import Commission, Membership
from apps.users.serializers import UserSerializer

class CommissionSerializer(serializers.ModelSerializer):
    coordinator_user = UserSerializer(source='coordinator', read_only=True)
    # Using source with the related_name to get lists
    # They should be read_only so we don't mess up creation
    members_list = serializers.SerializerMethodField(read_only=True)
    
    class Meta:
        model = Commission
        fields = ['id', 'name', 'description', 'campaign', 'coordinator', 'coordinator_user', 'members_list', 'created_at']

    def get_members_list(self, obj):
        return [
            {
                "id": m.id, 
                "user": m.user.id, 
                "user_detail": {
                    "id": m.user.id,
                    "username": m.user.username
                }, 
                "role": m.role
            } for m in obj.members.all()
        ]

class MembershipSerializer(serializers.ModelSerializer):
    user_detail = UserSerializer(source='user', read_only=True)

    class Meta:
        model = Membership
        fields = ['id', 'user', 'user_detail', 'commission', 'role', 'created_at']
