from fastapi import APIRouter, HTTPException, UploadFile, File

from app.config import get_settings
from app.services.azure_blob import upload_file

router = APIRouter()

ALLOWED_CONTENT_TYPES = {
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "image/gif",
    "audio/mpeg",
    "audio/mp3",
    "audio/wav",
    "audio/flac",
}


@router.post("/upload")
def upload_reference_file(file: UploadFile = File(...)):
    """Upload reference image or audio to Azure Blob, return URL."""
    settings = get_settings()
    if not settings.azure_storage_connection_string:
        raise HTTPException(
            status_code=503,
            detail="Azure Blob Storage is not configured. Set AZURE_STORAGE_CONNECTION_STRING.",
        )

    content_type = file.content_type or "application/octet-stream"
    if content_type.split(";")[0].strip().lower() not in ALLOWED_CONTENT_TYPES:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid file type. Allowed: {', '.join(ALLOWED_CONTENT_TYPES)}",
        )

    try:
        content = file.file.read()
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Failed to read file: {e}")

    try:
        url = upload_file(
            file_content=content,
            content_type=content_type,
            connection_string=settings.azure_storage_connection_string,
            container_name=settings.azure_storage_container_name,
        )
        return {"url": url, "filename": file.filename}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Upload failed: {str(e)}")
