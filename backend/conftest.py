import pytest
from rest_framework.test import APIClient
from model_bakery import baker
from django.contrib.auth import get_user_model

# Register custom fields with model_bakery
baker.generators.add('apps.core.fields.EncryptedCharField', lambda: 'Fake Encrypted Data')
baker.generators.add('apps.core.fields.EncryptedTextField', lambda: 'Fake Encrypted Text Body')

User = get_user_model()

@pytest.fixture
def api_client():
    """Returns an unauthenticated APIClient."""
    return APIClient()

@pytest.fixture
def coordinator_user(db):
    """Returns a user who acts as a coordinator/manager."""
    return baker.make(User, username='coord_user', email='coord@test.com')

@pytest.fixture
def member_user(db):
    """Returns a regular member user."""
    return baker.make(User, username='member_user', email='member@test.com')

@pytest.fixture
def authenticated_client(api_client, coordinator_user):
    """Returns an APIClient authenticated with coordinator_user."""
    api_client.force_authenticate(user=coordinator_user)
    api_client.user = coordinator_user # Expose user for easier building in tests
    return api_client

@pytest.fixture
def jwt_authenticated_client(api_client, coordinator_user):
    """
    Returns an APIClient that uses actual JWT authentication
    to simulate real-world request cycles.
    """
    from rest_framework_simplejwt.tokens import RefreshToken
    refresh = RefreshToken.for_user(coordinator_user)
    api_client.credentials(HTTP_AUTHORIZATION=f'Bearer {refresh.access_token}')
    api_client.user = coordinator_user # Expose user for test builder
    return api_client
