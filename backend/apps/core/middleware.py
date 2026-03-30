from django.utils.deprecation import MiddlewareMixin
from rest_framework.response import Response
from rest_framework import status
from django.http import JsonResponse
from django.utils import timezone

class ExpiryCheckMiddleware(MiddlewareMixin):
    def process_request(self, request):
        if request.user.is_authenticated:
            # Check if user has access_expires_at and if it's in the past
            if not getattr(request.user, 'is_access_valid', True):
                return JsonResponse(
                    {'error': 'Tus credenciales han expirado. Contacta al administrador Hunter.'},
                    status=status.HTTP_401_UNAUTHORIZED
                )
        return None
