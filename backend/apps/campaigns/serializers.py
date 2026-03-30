from rest_framework import serializers
from .models import Campaign, CampaignMembership
from apps.users.serializers import UserSerializer


class CampaignMembershipSerializer(serializers.ModelSerializer):
    username         = serializers.CharField(source='user.username', read_only=True)
    access_expires_at = serializers.DateTimeField(source='user.access_expires_at', read_only=True)

    class Meta:
        model  = CampaignMembership
        fields = ['id', 'user', 'username', 'role', 'access_expires_at', 'joined_at']
        read_only_fields = ['joined_at']


class CampaignSerializer(serializers.ModelSerializer):
    created_by_user = UserSerializer(source='created_by', read_only=True)
    members_list    = CampaignMembershipSerializer(source='campaign_memberships', many=True, read_only=True)

    class Meta:
        model  = Campaign
        fields = ['id', 'name', 'description', 'created_by', 'created_by_user', 'members_list', 'created_at']
        read_only_fields = ['created_by', 'created_at']
