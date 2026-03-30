from django.contrib import admin
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from apps.campaigns.views import CampaignViewSet
from apps.commissions.views import CommissionViewSet, MembershipViewSet
from apps.tasks.views import TaskViewSet
from drf_spectacular.views import SpectacularAPIView, SpectacularSwaggerView
from rest_framework.authtoken import views as authtoken_views
from rest_framework_simplejwt.views import (
    TokenObtainPairView,
    TokenRefreshView,
)

from apps.users.views import UserViewSet
from apps.notifications.views import NotificationViewSet

router = DefaultRouter()
router.register(r'campaigns', CampaignViewSet)
router.register(r'users', UserViewSet)
router.register(r'commissions', CommissionViewSet)
router.register(r'memberships', MembershipViewSet)
router.register(r'tasks', TaskViewSet)
router.register(r'notifications', NotificationViewSet, basename='notification')

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/', include(router.urls)),
    path('api/token-auth/', authtoken_views.obtain_auth_token, name='api_token_auth'),
    path('api/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
]
