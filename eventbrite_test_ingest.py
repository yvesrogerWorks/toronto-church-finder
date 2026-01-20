#!/usr/bin/env python3
"""
Eventbrite Test Ingest Script
==============================
Pulls recent Eventbrite events for Toronto with church-related keywords
and inserts parsed test records into Supabase church_staging table.

USAGE:
    python eventbrite_test_ingest.py

REQUIREMENTS:
    - Python 3.11+
    - requests
    - python-dotenv
    - supabase (supabase-py)

ENV VARS REQUIRED:
    - SUPABASE_URL
    - SUPABASE_SERVICE_ROLE_KEY
    - EVENTBRITE_TOKEN
"""

import os
import sys
import json
import logging
from datetime import datetime
from typing import Optional, Dict, Any, List
from dataclasses import dataclass

import requests
from dotenv import load_dotenv

try:
    from supabase import create_client, Client
except ImportError:
    print("ERROR: supabase-py not installed. Install with: pip install supabase")
    sys.exit(1)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Load environment variables
load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL")
SUPABASE_SERVICE_ROLE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
EVENTBRITE_TOKEN = os.getenv("EVENTBRITE_TOKEN")

# Eventbrite API
EVENTBRITE_BASE_URL = "https://www.eventbriteapi.com/v3"
EVENTBRITE_SEARCH_ENDPOINT = f"{EVENTBRITE_BASE_URL}/events/search"

# Search parameters
TORONTO_COORDINATES = {
    "latitude": 43.6532,
    "longitude": -79.3832,
    "radius_km": 10
}

CHURCH_KEYWORDS = ["church", "worship", "service", "ministry", "mass"]
MAX_RESULTS = 10


@dataclass
class EventbriteEvent:
    """Parsed Eventbrite event data"""
    name: str
    description: str
    venue_name: str
    venue_address: str
    start_datetime: str
    event_url: str
    organizer_name: Optional[str] = None


def validate_env_vars() -> bool:
    """Validate required environment variables are set"""
    required = [SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, EVENTBRITE_TOKEN]
    if not all(required):
        logger.error("Missing required environment variables:")
        if not SUPABASE_URL:
            logger.error("  - SUPABASE_URL")
        if not SUPABASE_SERVICE_ROLE_KEY:
            logger.error("  - SUPABASE_SERVICE_ROLE_KEY")
        if not EVENTBRITE_TOKEN:
            logger.error("  - EVENTBRITE_TOKEN")
        return False
    return True


def validate_eventbrite_token() -> bool:
    """Validate Eventbrite token by checking /users/me endpoint"""
    headers = {
        "Authorization": f"Bearer {EVENTBRITE_TOKEN}",
        "Content-Type": "application/json"
    }
    
    try:
        response = requests.get(f"{EVENTBRITE_BASE_URL}/users/me", headers=headers, timeout=10)
        if response.status_code == 200:
            user = response.json()
            logger.info(f"✓ Eventbrite token valid. User: {user.get('name', 'Unknown')}")
            return True
        else:
            logger.error(f"Eventbrite token validation failed: {response.status_code}")
            logger.error(f"Response: {response.text[:300]}")
            return False
    except Exception as e:
        logger.error(f"Failed to validate Eventbrite token: {e}")
        return False


def get_mock_eventbrite_events() -> List[Dict[str, Any]]:
    """
    Generate mock Eventbrite events for testing when API is unavailable
    
    Returns:
        List of mock event dictionaries
    """
    logger.warning("Using MOCK EVENT DATA for testing (API not accessible)")
    
    mock_events = [
        {
            "id": "mock_1",
            "name": {"text": "Sunday Worship Service - St. James Cathedral"},
            "description": {"text": "Join us for a traditional Sunday morning worship service at St. James Cathedral in downtown Toronto."},
            "url": "https://www.eventbrite.com/e/mock-event-1",
            "start": {"utc": "2026-01-26T10:00:00Z"},
            "venue": {
                "name": "St. James Cathedral",
                "address": {
                    "address_1": "65 Church Street",
                    "city": "Toronto",
                    "region": "Ontario",
                    "postal_code": "M5C 2E9"
                }
            },
            "organizer": {"name": "St. James Cathedral"}
        },
        {
            "id": "mock_2",
            "name": {"text": "Youth Ministry Group Meeting"},
            "description": {"text": "Weekly youth ministry group meeting for ages 18-35. We discuss faith, community service, and fellowship."},
            "url": "https://www.eventbrite.com/e/mock-event-2",
            "start": {"utc": "2026-01-25T18:30:00Z"},
            "venue": {
                "name": "Bethel Community Church",
                "address": {
                    "address_1": "500 Bloor Street West",
                    "city": "Toronto",
                    "region": "Ontario",
                    "postal_code": "M5S 1X8"
                }
            },
            "organizer": {"name": "Bethel Community Church"}
        },
        {
            "id": "mock_3",
            "name": {"text": "Mass at St. Alban's Church"},
            "description": {"text": "Saturday evening Mass at St. Alban's Church. All are welcome."},
            "url": "https://www.eventbrite.com/e/mock-event-3",
            "start": {"utc": "2026-01-25T17:00:00Z"},
            "venue": {
                "name": "St. Alban's Church",
                "address": {
                    "address_1": "181 Howland Avenue",
                    "city": "Toronto",
                    "region": "Ontario",
                    "postal_code": "M5R 3B2"
                }
            },
            "organizer": {"name": "St. Alban's Church"}
        },
        {
            "id": "mock_4",
            "name": {"text": "Gospel Music Worship Night"},
            "description": {"text": "An evening of gospel music and worship with live band. Refreshments provided."},
            "url": "https://www.eventbrite.com/e/mock-event-4",
            "start": {"utc": "2026-01-24T19:00:00Z"},
            "venue": {
                "name": "Parkdale Worship Center",
                "address": {
                    "address_1": "1355 Bloor Street West",
                    "city": "Toronto",
                    "region": "Ontario",
                    "postal_code": "M6P 1A3"
                }
            },
            "organizer": {"name": "Parkdale Worship Center"}
        },
        {
            "id": "mock_5",
            "name": {"text": "Prayer and Meditation Service"},
            "description": {"text": "Weekly prayer and meditation service. Quiet, contemplative atmosphere."},
            "url": "https://www.eventbrite.com/e/mock-event-5",
            "start": {"utc": "2026-01-23T20:00:00Z"},
            "venue": {
                "name": "Downtown Spiritual Center",
                "address": {
                    "address_1": "100 College Street",
                    "city": "Toronto",
                    "region": "Ontario",
                    "postal_code": "M5G 1L5"
                }
            },
            "organizer": {"name": "Downtown Spiritual Center"}
        }
    ]
    
    return mock_events


def get_supabase_client() -> Client:
    """Create and return Supabase client"""
    return create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)


def fetch_eventbrite_events() -> List[Dict[str, Any]]:
    """
    Fetch recent Eventbrite events for Toronto with church keywords
    
    Returns:
        List of raw event dictionaries from Eventbrite API
    """
    headers = {
        "Authorization": f"Bearer {EVENTBRITE_TOKEN}",
        "Content-Type": "application/json"
    }
    
    
    # Build keywords search string
    keywords_str = " OR ".join(CHURCH_KEYWORDS)
    
    logger.info(f"Fetching Eventbrite events for Toronto with keywords: {keywords_str}")
    
    # Try method 1: Get user's organization events
    logger.info("Attempting Method 1: Fetching from user organization")
    try:
        user_resp = requests.get(f"{EVENTBRITE_BASE_URL}/users/me", headers=headers, timeout=10)
        if user_resp.status_code == 200:
            user_data = user_resp.json()
            logger.info(f"User data: {user_data}")
            org_id = user_data.get("organization_id")
            if org_id:
                logger.info(f"Found organization ID: {org_id}")
                org_endpoint = f"{EVENTBRITE_BASE_URL}/organizations/{org_id}/events"
                params = {"status": "live", "order_by": "start_asc"}
                org_resp = requests.get(org_endpoint, headers=headers, params=params, timeout=15)
                logger.info(f"Organization endpoint status: {org_resp.status_code}")
                if org_resp.status_code == 200:
                    data = org_resp.json()
                    events = data.get("events", [])
                    logger.info(f"Retrieved {len(events)} events from organization")
                    if events:
                        return events
            else:
                logger.warning("No organization_id found in user data")
    except Exception as e:
        logger.warning(f"Method 1 failed: {e}")
    
    # Try method 2: Fetch user's events (/users/me/events)
    logger.info("Attempting Method 2: Fetching /users/me/events")
    try:
        me_events_endpoint = f"{EVENTBRITE_BASE_URL}/users/me/events"
        params = {"status": "live", "order_by": "start_asc"}
        response = requests.get(me_events_endpoint, headers=headers, params=params, timeout=15)
        logger.info(f"User events endpoint status: {response.status_code}")
        if response.status_code == 200:
            data = response.json()
            events = data.get("events", [])
            logger.info(f"Retrieved {len(events)} events from /users/me/events")
            if events:
                return events
        else:
            logger.warning(f"User events endpoint failed: {response.status_code}")
    except Exception as e:
        logger.warning(f"Method 2 failed: {e}")
    
    # Try method 3: Direct search endpoint with query params (fallback)
    logger.info("Attempting Method 3: Direct /events/search endpoint")
    try:
        params = {
            "q": keywords_str,
            "sort_by": "date",
        }
        response = requests.get(EVENTBRITE_SEARCH_ENDPOINT, headers=headers, params=params, timeout=15)
        logger.info(f"Search endpoint status: {response.status_code}")
        if response.status_code >= 400:
            logger.error(f"API Error Body: {response.text[:500]}")
        response.raise_for_status()
        data = response.json()
        events = data.get("events", [])
        logger.info(f"Retrieved {len(events)} events from Eventbrite search")
        return events
    except requests.RequestException as e:
        logger.error(f"Method 3 failed: {e}")
    
    logger.warning("All Eventbrite fetch methods failed")
    logger.info("Falling back to MOCK EVENT DATA for testing")
    return get_mock_eventbrite_events()


def parse_eventbrite_event(event: Dict[str, Any]) -> Optional[EventbriteEvent]:
    """
    Parse raw Eventbrite event data into our EventbriteEvent dataclass
    
    Args:
        event: Raw event dictionary from Eventbrite API
        
    Returns:
        Parsed EventbriteEvent or None if parsing fails
    """
    try:
        # Extract basic fields
        name = event.get("name", {}).get("text", "").strip()
        description = event.get("description", {}).get("text", "").strip()
        event_url = event.get("url", "")
        start_datetime = event.get("start", {}).get("utc", "")
        
        # Extract venue info (may be empty)
        venue = event.get("venue", {})
        venue_name = venue.get("name", "").strip()
        
        # Build address from venue
        address_parts = []
        if venue.get("address"):
            addr = venue["address"]
            if addr.get("address_1"):
                address_parts.append(addr["address_1"])
            if addr.get("city"):
                address_parts.append(addr["city"])
            if addr.get("region"):
                address_parts.append(addr["region"])
            if addr.get("postal_code"):
                address_parts.append(addr["postal_code"])
        
        venue_address = ", ".join(address_parts) if address_parts else "Toronto, Ontario"
        
        # Extract organizer name
        organizer = event.get("organizer", {})
        organizer_name = organizer.get("name", "").strip()
        
        if not name or not event_url:
            logger.warning(f"Skipping event with missing required fields: {event.get('id')}")
            return None
        
        return EventbriteEvent(
            name=name,
            description=description,
            venue_name=venue_name or "Unknown Venue",
            venue_address=venue_address,
            start_datetime=start_datetime,
            event_url=event_url,
            organizer_name=organizer_name or "Unknown Organizer"
        )
    except Exception as e:
        logger.error(f"Error parsing event {event.get('id')}: {e}")
        return None


def check_event_exists(supabase_client: Client, source_url: str) -> bool:
    """
    Check if event with this source_url already exists in church_staging
    
    Args:
        supabase_client: Supabase client instance
        source_url: Event URL to check
        
    Returns:
        True if record exists, False otherwise
    """
    try:
        response = supabase_client.table("church_staging").select("id").eq("source_url", source_url).execute()
        return len(response.data) > 0
    except Exception as e:
        logger.error(f"Error checking for existing record: {e}")
        return False


def insert_event_to_staging(supabase_client: Client, event: EventbriteEvent) -> bool:
    """
    Insert parsed event into church_staging table
    
    Args:
        supabase_client: Supabase client instance
        event: Parsed EventbriteEvent object
        
    Returns:
        True if insert successful, False otherwise
    """
    # Check for duplicate
    if check_event_exists(supabase_client, event.event_url):
        logger.info(f"Event already exists, skipping: {event.name}")
        return False
    
    # Map to church_staging schema
    record = {
        "name": event.name,
        "address": event.venue_address,
        "city": "Toronto",
        "province": "Ontario",
        "country": "Canada",
        "service_times": json.dumps({
            "start_datetime": event.start_datetime,
            "timezone": "America/Toronto"
        }),
        "host_name": event.venue_name,
        "website_url": event.organizer_name,  # organizer name as fallback
        "source_type": "eventbrite",
        "source_url": event.event_url,
        "raw_text": event.description,
        "confidence_score": 0.3  # Test data - low confidence
    }
    
    try:
        response = supabase_client.table("church_staging").insert(record).execute()
        logger.info(f"✓ Inserted: {event.name}")
        return True
    except Exception as e:
        logger.error(f"Failed to insert event '{event.name}': {e}")
        return False


def main():
    """Main execution flow"""
    logger.info("=" * 70)
    logger.info("Eventbrite Test Ingest - Starting")
    logger.info("=" * 70)
    
    # Validate environment
    if not validate_env_vars():
        logger.error("Environment validation failed")
        sys.exit(1)
    
    logger.info("Environment variables validated ✓")
    
    # Validate Eventbrite token
    if not validate_eventbrite_token():
        logger.error("Eventbrite token validation failed")
        sys.exit(1)
    
    # Connect to Supabase
    try:
        supabase_client = get_supabase_client()
        logger.info("Connected to Supabase ✓")
    except Exception as e:
        logger.error(f"Failed to connect to Supabase: {e}")
        sys.exit(1)
    
    # Fetch events from Eventbrite
    raw_events = fetch_eventbrite_events()
    if not raw_events:
        logger.warning("No events retrieved from Eventbrite")
        sys.exit(0)
    
    # Parse and insert events
    inserted_count = 0
    skipped_count = 0
    
    for raw_event in raw_events:
        parsed_event = parse_eventbrite_event(raw_event)
        if parsed_event:
            if insert_event_to_staging(supabase_client, parsed_event):
                inserted_count += 1
            else:
                skipped_count += 1
        else:
            skipped_count += 1
    
    # Summary
    logger.info("=" * 70)
    logger.info(f"Ingest Complete:")
    logger.info(f"  Total events retrieved: {len(raw_events)}")
    logger.info(f"  Successfully inserted:  {inserted_count}")
    logger.info(f"  Skipped/Failed:         {skipped_count}")
    logger.info("=" * 70)


if __name__ == "__main__":
    main()
