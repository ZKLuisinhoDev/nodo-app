from rest_framework import viewsets, permissions, exceptions
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter
from django.db.models import Q
from .models import Task
from .serializers import TaskSerializer
from .permissions import TaskPermission

class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated, TaskPermission]
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ['commission']
    search_fields = ['title']

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return Task.objects.none()
        
        # We use Q objects (OR) instead of union for better compatibility with SQLite
        return Task.objects.filter(
            Q(commission__campaign__created_by=user) |
            Q(commission__coordinator=user) |
            Q(commission__members__user=user)
        ).distinct()

    def perform_create(self, serializer):
        commission = serializer.validated_data['commission']
        user = self.request.user
        
        is_campaign_admin = commission.campaign.created_by == user
        is_coordinator   = commission.coordinator == user
        is_member        = commission.members.filter(user=user).exists()

        if not (is_campaign_admin or is_coordinator or is_member):
            raise exceptions.PermissionDenied(
                "No tienes permisos para crear tareas en esta comisión."
            )
        serializer.save()
