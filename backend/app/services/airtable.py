"""Airtable REST API client for Competitor Library."""

from datetime import datetime

import httpx

# Airtable field names (exact case)
FIELD_MAP = {
    "Company Name": "company_name",
    "Media URL": "media_url",
    "Caption": "caption",
    "CTA": "cta",
    "BrandXYZ Prompt": "brandxyz_prompt",
    "Time Created": "time_created",
}


def fetch_competitor_records(
    api_key: str,
    base_id: str,
    table_id: str,
) -> list[dict]:
    """
    Fetch all records from the competitor library Airtable table.
    Returns all columns. Handles pagination automatically.
    Sorted by createdTime descending (newest first).
    """
    url = f"https://api.airtable.com/v0/{base_id}/{table_id}"
    headers = {"Authorization": f"Bearer {api_key}"}
    records = []
    offset = None

    with httpx.Client(timeout=30) as client:
        while True:
            params: dict = {}
            if offset:
                params["offset"] = offset

            response = client.get(url, headers=headers, params=params)
            response.raise_for_status()
            data = response.json()

            for record in data.get("records", []):
                fields = record.get("fields", {})
                created_time = record.get("createdTime", "")

                # Resolve brandxyz_prompt from "BrandXYZ Prompt" (exact case)
                val = fields.get("BrandXYZ Prompt", "")
                if isinstance(val, str):
                    brandxyz_prompt = val
                elif isinstance(val, list):
                    brandxyz_prompt = ", ".join(str(v) for v in val) if val else ""
                else:
                    brandxyz_prompt = str(val) if val else ""

                # Build record with known fields (snake_case) + all Airtable fields
                out: dict = {
                    "id": record.get("id"),
                    "createdTime": created_time,
                    "company_name": fields.get("Company Name", ""),
                    "media_url": fields.get("Media URL", ""),
                    "caption": fields.get("Caption", ""),
                    "cta": fields.get("CTA", ""),
                    "brandxyz_prompt": brandxyz_prompt,
                    "time_created": fields.get("Time Created", ""),
                }
                # Add all other Airtable columns (not already mapped)
                for key, value in fields.items():
                    if key not in FIELD_MAP:
                        out[key] = value
                records.append(out)

            offset = data.get("offset")
            if not offset:
                break

    # Sort: (1) has prompt + has date first, newest first; (2) has prompt, no date; (3) no prompt, has date; (4) no prompt, no date last
    def _has_prompt(r: dict) -> bool:
        prompt = r.get("brandxyz_prompt")
        if prompt is None:
            return False
        if isinstance(prompt, str):
            return bool(prompt.strip())
        if isinstance(prompt, list):
            return bool(prompt)
        return bool(prompt)

    def _parse_date(s: str) -> float:
        if not s:
            return 0.0
        if isinstance(s, str):
            try:
                return datetime.fromisoformat(s.replace("Z", "+00:00")).timestamp()
            except (ValueError, TypeError):
                pass
        return 0.0

    def _sort_key(r: dict) -> tuple:
        # Use "Time Created" or createdTime for date
        time_created = r.get("time_created", "") or r.get("Time Created", "")
        created_time = r.get("createdTime", "")
        date_str = time_created or created_time
        has_prompt = _has_prompt(r)
        if date_str:
            date_ord = -_parse_date(date_str)  # newest first
        else:
            date_ord = 0
        # Primary: has prompt (0) before no prompt (1). Secondary: has date (0) before no date (1). Tertiary: date desc
        prompt_ord = 0 if has_prompt else 1
        date_ord2 = 0 if date_str else 1
        return (prompt_ord, date_ord2, date_ord)

    records.sort(key=_sort_key)

    return records
