from dotenv import load_dotenv

load_dotenv()  # loads .env into os.environ so the replicate SDK can read REPLICATE_API_TOKEN

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.api.routes import images, videos, uploads, competitor

app = FastAPI(
    title="BrandXYZ Brand Content System",
    description="Brand content tooling: generate images and videos via Replicate, with optional Azure uploads and Airtable-backed competitor library",
    version="0.1.0",
)

settings = get_settings()

# CORS: set CORS_ORIGINS env var to "*" to allow all, or a comma-separated list of origins.
_origins = settings.cors_origins_list
_allow_all = not _origins or (len(_origins) == 1 and _origins[0] == "*")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"] if _allow_all else _origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(uploads.router, prefix="/api", tags=["uploads"])
app.include_router(images.router, prefix="/api/images", tags=["images"])
app.include_router(videos.router, prefix="/api/videos", tags=["videos"])
app.include_router(competitor.router, prefix="/api", tags=["competitor-library"])


@app.get("/health")
def health():
    return {"status": "ok"}
