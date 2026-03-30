from rest_framework import viewsets, permissions
from .models import Campaign
from .serializers import CampaignSerializer
from .permissions import IsCampaignCreatorOrReadOnly
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter

class CampaignViewSet(viewsets.ModelViewSet):
    queryset = Campaign.objects.all()
    serializer_class = CampaignSerializer
    permission_classes = [permissions.IsAuthenticated] # Root check, IsCampaignCreatorOrReadOnly works for details
    filter_backends = [DjangoFilterBackend, SearchFilter]
    search_fields = ['name']

    def get_permissions(self):
        # We need simpler permission for create
        if self.action in ['create']:
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsCampaignCreatorOrReadOnly()]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)
