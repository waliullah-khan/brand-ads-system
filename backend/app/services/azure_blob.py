"""Azure Blob Storage client for reference image uploads."""

import uuid
from datetime import datetime

from azure.storage.blob import BlobServiceClient, ContentSettings


def upload_file(
    file_content: bytes,
    content_type: str,
    connection_string: str,
    container_name: str,
) -> str:
    """
    Upload file to Azure Blob Storage and return the blob URL.
    """
    blob_service_client = BlobServiceClient.from_connection_string(connection_string)
    container_client = blob_service_client.get_container_client(container_name)

    # Generate unique blob name: refs/YYYY-MM-DD/uuid.ext
    ext = _get_extension_from_content_type(content_type)
    date_prefix = datetime.utcnow().strftime("%Y-%m-%d")
    blob_name = f"refs/{date_prefix}/{uuid.uuid4().hex}{ext}"

    blob_client = container_client.get_blob_client(blob=blob_name)
    blob_client.upload_blob(
        file_content,
        overwrite=True,
        content_settings=ContentSettings(content_type=content_type),
    )
    return blob_client.url


def _get_extension_from_content_type(content_type: str) -> str:
    """Map content type to file extension."""
    mapping = {
        "image/jpeg": ".jpg",
        "image/jpg": ".jpg",
        "image/png": ".png",
        "image/webp": ".webp",
        "image/gif": ".gif",
    }
    return mapping.get(content_type.lower().split(";")[0].strip(), ".bin")
