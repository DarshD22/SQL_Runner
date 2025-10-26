from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.db import init_db

# Create FastAPI app
app = FastAPI(
    title=settings.APP_NAME,
    version=settings.VERSION,
    debug=settings.DEBUG
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize database on startup
@app.on_event("startup")
async def startup_event():
    """Initialize database tables on startup"""
    init_db()
    print(f"✓ Database initialized at: {settings.DB_PATH}")
    print(f"✓ {settings.APP_NAME} v{settings.VERSION} started")
    print(f"✓ Read-only mode: {settings.READ_ONLY_MODE}")


@app.get("/")
async def root():
    """Root endpoint - API health check"""
    return {
        "message": f"Welcome to {settings.APP_NAME}",
        "version": settings.VERSION,
        "status": "running",
        "read_only_mode": settings.READ_ONLY_MODE
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "database": str(settings.DB_PATH.exists())
    }


# Import and include routers
from app.routes import auth_routes, query_routes, tables_routes, history_routes

app.include_router(auth_routes.router, prefix="/auth", tags=["Authentication"])
app.include_router(query_routes.router, prefix="/api/query", tags=["Query Execution"])
app.include_router(tables_routes.router, prefix="/api/tables", tags=["Tables"])
app.include_router(history_routes.router, prefix="/api/history", tags=["History"])


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=settings.DEBUG
    )