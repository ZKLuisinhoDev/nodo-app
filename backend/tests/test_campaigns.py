import pytest
from django.urls import reverse
from rest_framework import status
from apps.campaigns.models import Campaign
from model_bakery import baker

@pytest.mark.django_db
class TestCampaigns:
    """Tests for the Campaign ViewSet and permissions logic."""

    def test_coordinator_can_create_campaign(self, authenticated_client):
        """Check if an authenticated user (coordinator) can create a campaign."""
        url = reverse('campaign-list')
        data = {'name': 'Campaign Fino 2026', 'description': 'Main political goal'}
        response = authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED, f"Expected 201, got {response.status_code}"
        assert response.data['name'] == 'Campaign Fino 2026'

    def test_coordinator_can_edit_their_own_campaign(self, authenticated_client):
        """Check if the creator of a campaign can update it."""
        campaign = baker.make(Campaign, name='Initial Name', created_by=authenticated_client.user)
        url = reverse('campaign-detail', args=[campaign.id])
        data = {'name': 'Updated Name'}
        response = authenticated_client.patch(url, data, format='json')
        
        assert response.status_code == status.HTTP_200_OK, f"Expected 200, got {response.status_code}"
        assert response.data['name'] == 'Updated Name'

    def test_coordinator_cannot_edit_another_user_campaign(self, authenticated_client):
        """Check if someone else's campaign is protected from malicious updates (403 forbidden)."""
        other_user = baker.make('users.User')
        other_campaign = baker.make(Campaign, name='Other Campaign', created_by=other_user)
        url = reverse('campaign-detail', args=[other_campaign.id])
        data = {'name': 'Hacked Name'}
        response = authenticated_client.patch(url, data, format='json')
        
        assert response.status_code == status.HTTP_403_FORBIDDEN, f"Expected 403, got {response.status_code}"

    def test_coordinator_can_delete_their_own_campaign(self, authenticated_client):
        """Check if deletion works as expected for authors."""
        campaign = baker.make(Campaign, created_by=authenticated_client.user)
        url = reverse('campaign-detail', args=[campaign.id])
        response = authenticated_client.delete(url)
        
        assert response.status_code == status.HTTP_204_NO_CONTENT, f"Expected 204, got {response.status_code}"
        assert Campaign.objects.count() == 0

    def test_list_campaigns_returns_all_for_now(self, authenticated_client):
        """
        Currently, the list returns all campaigns. 
        In the future, we may need to restrict it.
        """
        baker.make(Campaign, _quantity=3)
        url = reverse('campaign-list')
        response = authenticated_client.get(url)
        
        assert response.status_code == status.HTTP_200_OK
        assert len(response.data['results']) == 3
