from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth import get_user_model
from .serializers import UserSerializer
from apps.campaigns.models import Campaign, CampaignMembership

User = get_user_model()


class UserViewSet(viewsets.ModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    @action(detail=False, methods=['post'], url_path='create-campaign-member')
    def create_campaign_member(self, request):
        """Create a new user, assign to campaign pool with role and optional expiry."""
        username   = request.data.get('username')
        password   = request.data.get('password')
        campaign_id = request.data.get('campaign_id')
        expires_at = request.data.get('access_expires_at')
        role       = request.data.get('role', 'MEMBER')

        if not username or not password or not campaign_id:
            return Response({'error': 'Faltan datos obligatorios.'}, status=status.HTTP_400_BAD_REQUEST)

        if User.objects.filter(username=username).exists():
            return Response({'error': 'Usuario ya existe.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            campaign = Campaign.objects.get(id=campaign_id)
            user = User.objects.create_user(
                username=username,
                password=password,
                access_expires_at=expires_at if expires_at else None
            )
            CampaignMembership.objects.create(campaign=campaign, user=user, role=role)
            return Response(UserSerializer(user).data, status=status.HTTP_201_CREATED)
        except Campaign.DoesNotExist:
            return Response({'error': 'Campaña no encontrada.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=False, methods=['patch'], url_path='update-pool-role')
    def update_pool_role(self, request):
        """Update the role of a user in a campaign pool."""
        campaign_id = request.data.get('campaign_id')
        user_id     = request.data.get('user_id')
        role        = request.data.get('role')

        if not all([campaign_id, user_id, role]):
            return Response({'error': 'Faltan datos.'}, status=status.HTTP_400_BAD_REQUEST)

        if role not in ('COORDINATOR', 'MEMBER'):
            return Response({'error': 'Rol inválido.'}, status=status.HTTP_400_BAD_REQUEST)

        try:
            membership = CampaignMembership.objects.get(campaign_id=campaign_id, user_id=user_id)
            membership.role = role
            membership.save(update_fields=['role'])
            return Response({'status': 'ok', 'role': role})
        except CampaignMembership.DoesNotExist:
            return Response({'error': 'Membresía no encontrada.'}, status=status.HTTP_404_NOT_FOUND)

    @action(detail=True, methods=['post'], url_path='reset-password')
    def reset_password(self, request, pk=None):
        """Reset the password for a specific user. (Admin intent)"""
        user = self.get_object()
        new_password = request.data.get('password')

        if not new_password:
            return Response({'error': 'Falta el nuevo password.'}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.save()
        return Response({'status': 'Password actualizado con éxito.'}, status=status.HTTP_200_OK)
