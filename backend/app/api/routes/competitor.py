import time
from fastapi import APIRouter, HTTPException, Response
from pydantic import BaseModel, ConfigDict

from app.config import get_settings
from app.services.airtable import fetch_competitor_records

router = APIRouter()

# In-memory cache for competitor library (avoids repeated Airtable calls)
_competitor_cache_data: tuple[int, list[dict], float] | None = None  # (version, records, ts)
CACHE_TTL_SECONDS = 300  # 5 minutes
CACHE_VERSION = 3  # Bump to invalidate cache when field names change


class CompetitorRecord(BaseModel):
    """Competitor record with known fields + any extra Airtable columns."""

    model_config = ConfigDict(extra="allow")

    id: str
    createdTime: str = ""
    media_url: str = ""
    caption: str = ""
    cta: str = ""
    brandxyz_prompt: str = ""


def _get_cached_records() -> list[dict] | None:
    global _competitor_cache_data
    if _competitor_cache_data is None:
        return None
    version, records, ts = _competitor_cache_data
    if version != CACHE_VERSION or (time.time() - ts) >= CACHE_TTL_SECONDS:
        _competitor_cache_data = None
        return None
    return records


def _set_cached_records(records: list[dict]) -> None:
    global _competitor_cache_data
    _competitor_cache_data = (CACHE_VERSION, records, time.time())


@router.get("/competitor-library", response_model=list[CompetitorRecord])
def get_competitor_library(response: Response):
    """Fetch competitor library from Airtable. Cached for 5 minutes."""
    response.headers["Cache-Control"] = "no-store, max-age=0"
    cached = _get_cached_records()
    if cached is not None:
        return cached

    settings = get_settings()
    if not settings.airtable_api_key or not settings.airtable_base_id or not settings.airtable_table_id:
        raise HTTPException(
            status_code=503,
            detail="Airtable is not configured. Set AIRTABLE_API_KEY, AIRTABLE_BASE_ID, AIRTABLE_TABLE_ID in .env",
        )
    try:
        records = fetch_competitor_records(
            api_key=settings.airtable_api_key,
            base_id=settings.airtable_base_id,
            table_id=settings.airtable_table_id,
        )
        _set_cached_records(records)
        return records
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
