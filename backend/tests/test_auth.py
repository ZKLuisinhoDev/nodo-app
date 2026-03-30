import pytest
from django.urls import reverse
from rest_framework import status
from django.contrib.auth import get_user_model

User = get_user_model()

@pytest.mark.django_db
def test_login_returns_jwt_token(api_client):
    """
    Check if submitting valid credentials to /api/token/ 
    returns access and refresh tokens correctly.
    """
    password = 'secure_password_fino'
    user = User.objects.create_user(username='test_user', password=password, email='user@test.com')
    
    url = reverse('token_obtain_pair')
    data = {'username': user.username, 'password': password}
    response = api_client.post(url, data, format='json')
    
    assert response.status_code == status.HTTP_200_OK, f"Expected 200, got {response.status_code}"
    assert 'access' in response.data, "JWT access token missing in response"
    assert 'refresh' in response.data, "JWT refresh token missing in response"

@pytest.mark.django_db
def test_protected_endpoint_rejects_unauthenticated(api_client):
    """
    Check that a protected endpoint (like campaigns list) 
    fails with 401 when no token is provided.
    """
    url = reverse('campaign-list')
    response = api_client.get(url)
    
    assert response.status_code == status.HTTP_401_UNAUTHORIZED, f"Expected 401, got {response.status_code}"

@pytest.mark.django_db
def test_protected_endpoint_accepts_valid_jwt(jwt_authenticated_client):
    """
    Check that a protected endpoint works fine when 
    a valid JWT token is provided.
    """
    url = reverse('campaign-list')
    response = jwt_authenticated_client.get(url)
    
    assert response.status_code == status.HTTP_200_OK, f"Expected 200, got {response.status_code}"
