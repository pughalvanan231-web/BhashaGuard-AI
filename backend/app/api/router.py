from fastapi import APIRouter
from app.api.routes.ai import router as ai_router
from app.api.routes.evaluations import router as evaluations_router
from app.api.routes.health import router as health_router
from app.api.routes.models import router as models_router
from app.api.routes.tests import router as tests_router

api_router = APIRouter()
api_router.include_router(health_router)
api_router.include_router(tests_router)
api_router.include_router(models_router)
api_router.include_router(evaluations_router)
api_router.include_router(ai_router)
