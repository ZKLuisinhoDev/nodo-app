from rest_framework import permissions


class TaskPermission(permissions.BasePermission):
    """
    Permission rules for Task objects:
    - Campaign admin (created_by), commission coordinator, or commission member = full read
    - Status changes (PATCH) = coordinator, member assigned, or campaign admin
    - Delete = coordinator or campaign admin only
    """

    def _is_admin(self, request, obj):
        return obj.commission.campaign.created_by == request.user

    def _is_coordinator(self, request, obj):
        return obj.commission.coordinator == request.user

    def _is_member(self, request, obj):
        return obj.commission.members.filter(user=request.user).exists()

    def has_object_permission(self, request, view, obj):
        if self._is_admin(request, obj) or self._is_coordinator(request, obj) or self._is_member(request, obj):
            if request.method in permissions.SAFE_METHODS:
                return True
            if request.method in ['PATCH', 'PUT']:
                # Assigned user can also update their task status
                return (
                    self._is_admin(request, obj)
                    or self._is_coordinator(request, obj)
                    or obj.assigned_to == request.user
                )
            if request.method == 'DELETE':
                return self._is_admin(request, obj) or self._is_coordinator(request, obj)
        return False
