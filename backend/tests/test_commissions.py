import pytest
from django.urls import reverse
from rest_framework import status
from apps.campaigns.models import Campaign
from apps.commissions.models import Commission, Membership
from model_bakery import baker

@pytest.mark.django_db
class TestCommissions:
    """Tests for the Commission Management logic."""

    def test_coordinator_can_create_commission_inside_campaign(self, authenticated_client):
        """Check that a user with the campaign role can create sub-commissions."""
        campaign = baker.make(Campaign, name='Campaign 1', created_by=authenticated_client.user)
        url = reverse('commission-list')
        data = {'name': 'Security Commission', 'campaign': campaign.id, 'coordinator': authenticated_client.user.id}
        response = authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED, f"Expected 201, got {response.status_code}"
        assert response.data['name'] == 'Security Commission'

    def test_commission_correctly_linked_to_campaign(self, authenticated_client):
        """Verify FK relationship is properly set in DB."""
        campaign = baker.make(Campaign, created_by=authenticated_client.user)
        commission = baker.make(Commission, name='Sales', campaign=campaign)
        
        assert commission.campaign.name == 'Campaign 1' # Assuming default baker behavior or specific value
        assert Commission.objects.filter(campaign=campaign).count() == 1

    def test_filtering_by_campaign_works(self, authenticated_client):
        """Check if filtering GET /api/commissions/?campaign={id} works."""
        camp1 = baker.make(Campaign, created_by=authenticated_client.user)
        camp2 = baker.make(Campaign, created_by=authenticated_client.user)
        baker.make(Commission, campaign=camp1, _quantity=2)
        baker.make(Commission, campaign=camp2, _quantity=3)
        
        url = f"{reverse('commission-list')}?campaign={camp1.id}"
        response = authenticated_client.get(url)
        
        assert response.status_code == 200
        assert len(response.data['results']) == 2

    def test_member_cannot_easily_manipulate_commission_outside_permissions(self, api_client, member_user):
        """User without access cannot update commission details."""
        api_client.force_authenticate(user=member_user)
        other_user = baker.make('users.User')
        other_campaign = baker.make(Campaign, created_by=other_user)
        commission = baker.make(Commission, name='Sensitive', campaign=other_campaign, coordinator=other_user)
        
        url = reverse('commission-detail', args=[commission.id])
        data = {'name': 'Malicious Name'}
        response = api_client.patch(url, data, format='json')
        
        assert response.status_code == status.HTTP_403_FORBIDDEN
