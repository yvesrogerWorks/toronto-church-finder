#!/usr/bin/env python3
"""
Eventbrite Web Scraper Test Ingest Script
===========================================
Scrapes Eventbrite's PUBLIC website search results for church-related events
and inserts parsed test records into Supabase church_staging table.

SETUP:
    pip install playwright python-dotenv supabase beautifulsoup4
    python -m playwright install chromium

USAGE:
    python eventbrite_web_test_ingest.py

REQUIREMENTS:
    - Python 3.11+
    - playwright (for headless browser scraping)
    - beautifulsoup4 (for HTML parsing)
    - python-dotenv
    - supabase (supabase-py)

ENV VARS REQUIRED:
    - SUPABASE_URL
    - SUPABASE_SERVICE_ROLE_KEY
    - SEARCH_CITY (default: Toronto)
    - SEARCH_QUERIES (comma-separated keywords, default: church,worship,mass,ministry)
"""

import os
import sys
import json
import logging
import time
from datetime import datetime
import datetime as dt
from typing import Optional, Dict, Any, List, Set
from dataclasses import dataclass
from urllib.parse import urljoin, urlparse

import requests
from dotenv import load_dotenv

try:
    from playwright.sync_api import sync_playwright, Page
    from bs4 import BeautifulSoup
except ImportError as e:
    print(f"ERROR: Missing dependencies. Install with:")
    print("  pip install playwright python-dotenv supabase beautifulsoup4")
    print("  python -m playwright install chromium")
    sys.exit(1)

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
SEARCH_CITY = os.getenv("SEARCH_CITY", "Toronto")
SEARCH_QUERIES_STR = os.getenv("SEARCH_QUERIES", "church,worship,mass,ministry")
SEARCH_QUERIES = [q.strip() for q in SEARCH_QUERIES_STR.split(",")]

# Eventbrite web constants
EVENTBRITE_BASE_URL = "https://www.eventbrite.com"
EVENTBRITE_SEARCH_URL = f"{EVENTBRITE_BASE_URL}/d/{SEARCH_CITY}/events"

MAX_RESULTS_PER_QUERY = 5  # Fetch ~5 per query, aim for ~10 unique total
MAX_RESULTS_TOTAL = 10

# Playwright settings
PLAYWRIGHT_TIMEOUT = 30000  # 30 seconds
PLAYWRIGHT_HEADLESS = True


@dataclass
class ScrapedEvent:
    """Scraped event data"""
    title: str
    event_url: str
    date_text: str = ""
    venue_text: str = ""
    description: str = ""
    
    @property
    def raw_text(self) -> str:
        """Combine all fields into raw_text"""
        parts = [
            self.title,
            self.date_text,
            self.venue_text,
            self.description
        ]
        return " | ".join(p.strip() for p in parts if p.strip())


def validate_env_vars() -> bool:
    """Validate required environment variables"""
    required = [SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY]
    if not all(required):
        logger.error("Missing required environment variables:")
        if not SUPABASE_URL:
            logger.error("  - SUPABASE_URL")
        if not SUPABASE_SERVICE_ROLE_KEY:
            logger.error("  - SUPABASE_SERVICE_ROLE_KEY")
        return False
    return True


def get_supabase_client() -> Client:
    """Create and return Supabase client"""
    return create_client(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)


def event_exists_in_staging(supabase_client: Client, source_url: str) -> bool:
    """Check if event already exists by source_url"""
    try:
        response = supabase_client.table("church_staging").select("id").eq("source_url", source_url).execute()
        return len(response.data) > 0
    except Exception as e:
        logger.warning(f"Error checking for existing event: {e}")
        return False


def scrape_eventbrite_events() -> List[ScrapedEvent]:
    """
    Scrape Eventbrite website for church-related events using Playwright
    
    Returns:
        List of ScrapedEvent objects (deduplicated by event_url)
    """
    events: Dict[str, ScrapedEvent] = {}  # Use dict for deduplication by URL
    
    logger.info(f"Starting Eventbrite web scrape for: {SEARCH_CITY}")
    logger.info(f"Search queries: {', '.join(SEARCH_QUERIES)}")
    
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=PLAYWRIGHT_HEADLESS)
        
        for query in SEARCH_QUERIES:
            if len(events) >= MAX_RESULTS_TOTAL:
                logger.info(f"Reached max results ({MAX_RESULTS_TOTAL}), stopping scrape")
                break
            
            logger.info(f"\n--- Searching for: '{query}' ---")
            search_url = f"{EVENTBRITE_SEARCH_URL}?q={query}"
            
            try:
                page = browser.new_page()
                page.set_default_timeout(PLAYWRIGHT_TIMEOUT)
                
                logger.info(f"Navigating to: {search_url}")
                page.goto(search_url, wait_until="domcontentloaded")
                
                # Wait for event cards to load
                try:
                    page.wait_for_selector("div[data-testid='discover-search-desktop'], a[href*='/e/']", timeout=10000)
                except:
                    logger.warning(f"Timeout waiting for event cards on page")
                
                # Extract event data using Playwright (more reliable than BeautifulSoup on dynamic content)
                event_data = page.evaluate("""() => {
                    const events = [];
                    // Find all event links
                    const links = document.querySelectorAll('a[href*="/e/"]');
                    links.forEach((link) => {
                        if (!link.href.includes('/e/')) return;
                        
                        // Get the event title - try multiple strategies
                        let title = '';
                        
                        // Strategy 1: Look for title within the link or nearest container
                        let titleEl = link.querySelector('[data-testid="event-title"], h3, h2, [class*="Title"], [class*="title"]');
                        if (titleEl) {
                            title = titleEl.textContent?.trim();
                        }
                        
                        // Strategy 2: Look in parent containers
                        if (!title || title.length < 3) {
                            const card = link.closest('div[data-testid], article, [role="link"], .event-card');
                            if (card) {
                                titleEl = card.querySelector('h3, h2, [data-testid="event-title"], [class*="Title"]');
                                if (titleEl) title = titleEl.textContent?.trim();
                            }
                        }
                        
                        // Strategy 3: Use link's aria-label or title attribute
                        if (!title || title.length < 3) {
                            title = link.getAttribute('aria-label') || link.getAttribute('title') || '';
                        }
                        
                        // Strategy 4: Use link text content (but clean it up)
                        if (!title || title.length < 3) {
                            const text = link.textContent?.trim() || '';
                            // Filter out common non-title text
                            if (!text.includes('Featured') && !text.includes('Save') && text.length > 3) {
                                title = text;
                            }
                        }
                        
                        // Clean up title
                        title = title?.substring(0, 150)?.trim() || '';
                        
                        // Skip if still no title
                        if (!title || title.length < 3) return;
                        
                        // Extract date - look for time elements or date-like text
                        const dateEl = link.querySelector('time, [data-testid*="date"], [aria-label*="202"], [class*="date"]');
                        const date = (dateEl?.textContent?.trim() || dateEl?.getAttribute('datetime') || '').substring(0, 100);
                        
                        // Extract location
                        const locationEl = link.querySelector('[data-testid*="location"], [data-testid*="venue"], [aria-label*="location"], [class*="location"]');
                        const location = (locationEl?.textContent?.trim() || '').substring(0, 100);
                        
                        events.push({
                            url: link.href,
                            title: title,
                            date: date,
                            location: location
                        });
                    });
                    return events;
                }""")
                
                logger.info(f"Found {len(event_data)} event links on page")
                
                for idx, evt in enumerate(event_data):
                    if len(events) >= MAX_RESULTS_TOTAL:
                        break
                    
                    try:
                        event_url = evt.get("url", "")
                        if not event_url or "/e/" not in event_url:
                            continue
                        
                        # Normalize URL
                        event_url = event_url.split("?")[0]  # Remove query params
                        
                        # Skip if already scraped
                        if event_url in events:
                            continue
                        
                        title = evt.get("title", "Unknown Event").strip()
                        if not title or title == "Unknown Event" or title.startswith("Event "):
                            logger.warning(f"  [debug] Could not extract title for URL: {event_url}")
                            title = f"Event_{event_url.split('/')[-1][:30]}"  # Use part of URL as fallback
                        
                        logger.debug(f"  [debug] Title extracted: '{title}'")
                        date_text = evt.get("date", "").strip()
                        venue_text = evt.get("location", "").strip() or f"{SEARCH_CITY}, Ontario"
                        
                        # Create event object
                        event = ScrapedEvent(
                            title=title,
                            event_url=event_url,
                            date_text=date_text,
                            venue_text=venue_text,
                            description=""
                        )
                        
                        events[event_url] = event
                        logger.info(f"  ✓ Scraped: {title[:60]}...")
                        
                    except Exception as e:
                        logger.warning(f"  ✗ Error parsing event {idx}: {e}")
                        continue
                
                page.close()
                
            except Exception as e:
                logger.error(f"Error searching for query '{query}': {e}")
                continue
            
            # Small delay between queries
            time.sleep(1)
        
        browser.close()
    
    logger.info(f"\n✓ Scraped {len(events)} unique events total")
    return list(events.values())


def insert_event_to_staging(supabase_client: Client, event: ScrapedEvent) -> bool:
    """
    Insert scraped event into church_staging table
    
    Args:
        supabase_client: Supabase client instance
        event: ScrapedEvent object
        
    Returns:
        True if insert successful, False otherwise
    """
    # Check for duplicate
    if event_exists_in_staging(supabase_client, event.event_url):
        logger.info(f"Event already exists, skipping: {event.title}")
        return False
    
    # Map to church_staging schema
    record = {
        "name": event.title,
        "address": event.venue_text,
        "city": SEARCH_CITY,
        "province": "Ontario",
        "country": "Canada",
        "languages": None,
        "ministry_type": None,
        "denomination": None,
        "service_times": json.dumps({
            "date_text": event.date_text,
            "scraped_at": datetime.now(dt.UTC).isoformat()
        }),
        "host_name": None,
        "host_type": "Unknown",
        "website_url": None,
        "source_type": "eventbrite_web",
        "source_url": event.event_url,
        "raw_text": event.raw_text,
        "confidence_score": 0.2,  # Test data - low confidence for web scrape
        "processing_notes": "scraped from Eventbrite web search (test)"
    }
    
    try:
        response = supabase_client.table("church_staging").insert(record).execute()
        logger.info(f"✓ Inserted: {event.title}")
        return True
    except Exception as e:
        logger.error(f"Failed to insert event '{event.title}': {e}")
        return False


def main():
    """Main execution flow"""
    logger.info("=" * 80)
    logger.info("Eventbrite Web Scraper Test Ingest - Starting")
    logger.info("=" * 80)
    
    # Validate environment
    if not validate_env_vars():
        logger.error("Environment validation failed")
        sys.exit(1)
    
    logger.info("Environment variables validated ✓")
    
    # Connect to Supabase
    try:
        supabase_client = get_supabase_client()
        logger.info("Connected to Supabase ✓")
    except Exception as e:
        logger.error(f"Failed to connect to Supabase: {e}")
        sys.exit(1)
    
    # Scrape Eventbrite website
    logger.info("\nStarting web scrape...")
    scraped_events = scrape_eventbrite_events()
    
    if not scraped_events:
        logger.warning("No events scraped from Eventbrite")
        sys.exit(0)
    
    # Insert events
    inserted_count = 0
    skipped_count = 0
    
    logger.info(f"\nInserting {len(scraped_events)} events into church_staging...")
    
    for event in scraped_events:
        if insert_event_to_staging(supabase_client, event):
            inserted_count += 1
        else:
            skipped_count += 1
    
    # Summary
    logger.info("=" * 80)
    logger.info("Ingest Complete:")
    logger.info(f"  Total events scraped:    {len(scraped_events)}")
    logger.info(f"  Successfully inserted:   {inserted_count}")
    logger.info(f"  Skipped/Failed:          {skipped_count}")
    logger.info("=" * 80)


if __name__ == "__main__":
    main()
