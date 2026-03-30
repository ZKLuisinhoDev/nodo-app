import pytest
from apps.campaigns.models import Campaign
from django.db import connection
from django.conf import settings
from model_bakery import baker

@pytest.mark.django_db
def test_encrypted_fields_not_stored_as_plain_text():
    """
    Check if the database really stores encrypted strings 
    instead of the plain text.
    """
    plain_text = "Highly Sensitive Political Campaign Name"
    campaign = baker.make(Campaign, name=plain_text)
    
    # Query database directly using plain SQL to verify the raw value
    with connection.cursor() as cursor:
        cursor.execute("SELECT name FROM campaigns_campaign WHERE id = %s", [campaign.id])
        raw_value = cursor.fetchone()[0]
        
    assert plain_text not in raw_value, f"Data '{plain_text}' found in raw DB value '{raw_value}'!"
    assert len(raw_value) > len(plain_text)

@pytest.mark.django_db
def test_encrypted_fields_return_correct_decrypted_value_via_api(jwt_authenticated_client):
    """
    Check if the API transparently decrypts the data 
    for the authorized user.
    """
    from django.urls import reverse
    plain_text = "Fino Campaign Name for Member"
    campaign = baker.make(Campaign, name=plain_text, created_by=jwt_authenticated_client.user)
    
    url = reverse('campaign-detail', args=[campaign.id])
    response = jwt_authenticated_client.get(url)
    
    assert response.status_code == 200, "Expected 200 OK"
    assert response.data['name'] == plain_text, "Encryption/Decryption is not transparent for API!"

@pytest.mark.django_db
def test_fernet_key_missing_raises_error(settings):
    """
    Check that changing the SECRET_KEY (used for encryption) 
    causes data to become unreadable for the core field. 
    Our field handles errors but for the test we check the mixin logic directly.
    """
    from apps.core.fields import EncryptedCharField
    
    field = EncryptedCharField()
    original_text = "My secret data"
    encrypted_value = field.get_prep_value(original_text)
    
    # Update secret key to another value (simulating key loss/change)
    settings.SECRET_KEY = "another-secret-key-of-more-than-thirty-two-chars-long"
    
    # Decoding with the wrong key should not return the original text
    # The mixin's from_db_value returns original if it fails, let's test that
    decrypted = field.from_db_value(encrypted_value, None, None)
    assert decrypted != original_text, "Data was decrypted even with a different SECRET_KEY!"
