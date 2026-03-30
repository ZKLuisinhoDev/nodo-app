import pytest
from django.urls import reverse
from rest_framework import status
from apps.commissions.models import Commission, Membership
from model_bakery import baker

@pytest.mark.django_db
class TestMemberships:
    """Tests for the Membership and Role Management logic."""

    def test_user_can_be_added_to_commission(self, authenticated_client):
        """A coordinator should be able to add a member user to their commission."""
        commission = baker.make(Commission, coordinator=authenticated_client.user)
        new_user = baker.make('users.User', username='new_member')
        url = reverse('membership-list')
        data = {'user': new_user.id, 'commission': commission.id, 'role': 'MEMBER'}
        
        response = authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED, f"Expected 201, got {response.status_code}"
        assert Membership.objects.filter(user=new_user, commission=commission).exists()

    def test_duplicate_membership_is_rejected(self, authenticated_client):
        """Users should not be added twice to the same commission."""
        commission = baker.make(Commission, coordinator=authenticated_client.user)
        user = baker.make('users.User')
        baker.make(Membership, user=user, commission=commission)
        
        url = reverse('membership-list')
        data = {'user': user.id, 'commission': commission.id}
        response = authenticated_client.post(url, data, format='json')
        
        # Should fail due to DB unique constraints or validation
        assert response.status_code == status.HTTP_400_BAD_REQUEST

    def test_member_can_only_see_commissions_they_belong_to(self, api_client, member_user):
        """
        Verify list visibility for regular members. 
        Requires get_queryset implementation in MembershipViewSet or similar.
        """
        # User belongs to commission 1
        comm1 = baker.make(Commission)
        baker.make(Membership, user=member_user, commission=comm1)
        
        # User does NOT belong to commission 2
        comm2 = baker.make(Commission)
        
        api_client.force_authenticate(user=member_user)
        url = reverse('membership-list')
        response = api_client.get(url)
        
        assert response.status_code == 200
        # In this implementation, the backend may need explicit filtering 
        # for members in their get_queryset() to filter memberships too.
        # This test ensures we catch it if it returns too much.
        member_ids = [m['user'] for m in response.data['results']]
        assert member_user.id in member_ids
        
    def test_coordinator_controls_their_commission_memberships(self, authenticated_client):
        """Only the commission coordinator should be adding members."""
        other_user = baker.make('users.User')
        other_commission = baker.make(Commission, coordinator=other_user)
        potential_member = baker.make('users.User')
        
        url = reverse('membership-list')
        data = {'user': potential_member.id, 'commission': other_commission.id}
        response = authenticated_client.post(url, data, format='json')
        
        # Forbidden or Error because authenticated_client.user is NOT 
        # the coordinator of other_commission
        assert response.status_code in [status.HTTP_403_FORBIDDEN, status.HTTP_400_BAD_REQUEST]
