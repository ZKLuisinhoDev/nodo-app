from rest_framework import viewsets, permissions, exceptions
from django_filters.rest_framework import DjangoFilterBackend
from .models import Commission, Membership
from .serializers import CommissionSerializer, MembershipSerializer
from .permissions import IsCoordinatorOrReadOnly, IsCoordinatorForMembership
from apps.campaigns.models import CampaignMembership

class CommissionViewSet(viewsets.ModelViewSet):
    queryset = Commission.objects.all()
    serializer_class = CommissionSerializer
    permission_classes = [permissions.IsAuthenticated, IsCoordinatorOrReadOnly]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['campaign']

class MembershipViewSet(viewsets.ModelViewSet):
    queryset = Membership.objects.all()
    serializer_class = MembershipSerializer
    permission_classes = [permissions.IsAuthenticated, IsCoordinatorForMembership]
    filter_backends = [DjangoFilterBackend]
    filterset_fields = ['commission']

    def perform_create(self, serializer):
        commission = serializer.validated_data['commission']
        user_to_add = serializer.validated_data['user']
        current_user = self.request.user
        
        # 1. Permission check: campaign admin or commission coordinator
        is_admin = commission.campaign.created_by == current_user
        is_coord = commission.coordinator == current_user
        
        if not (is_admin or is_coord):
            raise exceptions.PermissionDenied("No tienes permisos para asignar miembros a esta unidad estratégica.")

        # 2. Simple Role Logic: auto-pick role from the campaign pool
        try:
            pool_membership = CampaignMembership.objects.get(
                campaign=commission.campaign, 
                user=user_to_add
            )
            serializer.validated_data['role'] = pool_membership.role
        except CampaignMembership.DoesNotExist:
            # Fallback if somehow not in pool (shouldn't happen with current UI)
            serializer.validated_data['role'] = 'MEMBER'

        serializer.save()
