from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import engine, Base
from .routes import tickets

# Initialize database tables on startup
# This creates the SQLite database file and tables automatically if they don't exist.
Base.metadata.create_all(bind=engine)

# Initialize FastAPI App
app = FastAPI(
    title="Customer Support CRM API",
    description="Backend API for managing support tickets and internal staff notes.",
    version="1.0.0"
)

# Configure CORS Middleware
# Allows the React frontend to communicate with this API when running on different hosts/ports.
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # In production, specify frontend domain. For development/Railway, "*" is ideal.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routes with the /api prefix
app.include_router(tickets.router, prefix="/api")

# Root endpoint for health check
@app.get("/")
def health_check():
    return {
        "status": "healthy",
        "message": "Customer Support Ticket CRM API is running."
    }
