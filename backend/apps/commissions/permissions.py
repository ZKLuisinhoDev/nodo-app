from rest_framework import permissions

class IsCoordinatorOrReadOnly(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.coordinator == request.user

class IsCoordinatorForMembership(permissions.BasePermission):
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        # For create/update, check if user is coordinator of the commission
        # It's better checked at the object/serializer level or via data
        return True

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
        return obj.commission.coordinator == request.user
