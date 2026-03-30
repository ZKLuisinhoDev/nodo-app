import pytest
from django.urls import reverse
from rest_framework import status
from apps.commissions.models import Commission, Membership
from apps.tasks.models import Task
from model_bakery import baker

@pytest.mark.django_db
class TestTasks:
    """Tests for the Task Management and lifecycle logic."""

    def test_coordinator_can_create_task_inside_commission(self, authenticated_client):
        """Verify that a commission coordinator can create tasks."""
        commission = baker.make(Commission, coordinator=authenticated_client.user)
        url = reverse('task-list')
        data = {'title': 'New Task', 'commission': commission.id, 'status': 'PENDING'}
        response = authenticated_client.post(url, data, format='json')
        
        assert response.status_code == status.HTTP_201_CREATED, f"Expected 201, got {response.status_code}"
        assert response.data['title'] == 'New Task'

    def test_task_assigned_to_member_correctly(self, authenticated_client, member_user):
        """Ensure assigning a task to a different user works and persists."""
        commission = baker.make(Commission, coordinator=authenticated_client.user)
        task = baker.make(Task, title='Review Budget', commission=commission, assigned_to=member_user)
        
        assert task.assigned_to.id == member_user.id
        assert Task.objects.get(id=task.id).assigned_to == member_user

    def test_member_can_update_task_status(self, api_client, member_user):
        """Verify that an assigned user can update the status field only."""
        coordinator = baker.make('users.User')
        commission = baker.make(Commission, coordinator=coordinator)
        # Assuming membership for access logic
        baker.make(Membership, user=member_user, commission=commission, role='MEMBER')
        task = baker.make(Task, title='Fix logo', commission=commission, assigned_to=member_user, status='PENDING')
        api_client.force_authenticate(user=member_user)
        
        url = reverse('task-detail', args=[task.id])
        data = {'status': 'IN_PROGRESS'}
        response = api_client.patch(url, data, format='json')
        
        assert response.status_code == status.HTTP_200_OK, f"Expected 200, got {response.status_code}"
        assert response.data['status'] == 'IN_PROGRESS'

    def test_filtering_by_commission_works(self, authenticated_client):
        """Check the GET /api/tasks/?commission={id} filtering capability."""
        comm1 = baker.make(Commission, coordinator=authenticated_client.user)
        comm2 = baker.make(Commission, coordinator=authenticated_client.user)
        
        # We MUST add the user as a member to see the tasks in the queryset
        baker.make(Membership, user=authenticated_client.user, commission=comm1, role='MEMBER')
        baker.make(Membership, user=authenticated_client.user, commission=comm2, role='MEMBER')
        
        baker.make(Task, commission=comm1, _quantity=3)
        baker.make(Task, commission=comm2, _quantity=2)
        
        url = f"{reverse('task-list')}?commission={comm1.id}"
        response = authenticated_client.get(url)
        
        assert response.status_code == 200
        assert len(response.data['results']) == 3

    def test_member_cannot_delete_task(self, api_client, member_user):
        """Only coordinators or admins should be able to delete tasks."""
        coordinator = baker.make('users.User')
        commission = baker.make(Commission, coordinator=coordinator)
        # Even to DELETE (to get 403 instead of 404), the user must have access to the object via queryset/filter
        baker.make(Membership, user=member_user, commission=commission, role='MEMBER')
        task = baker.make(Task, title='Sensitive Task', commission=commission, assigned_to=member_user)
        api_client.force_authenticate(user=member_user)
        
        url = reverse('task-detail', args=[task.id])
        response = api_client.delete(url)
        
        # If the queryset filters out non-members, we get 404 if not a member.
        # But here we made them a member, so the permission class TaskPermission.has_object_permission 
        # should trigger the 403 on DELETE.
        assert response.status_code == status.HTTP_403_FORBIDDEN, f"Expected 403, got {response.status_code}"
