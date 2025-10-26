import os
from pathlib import Path
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

class Settings:
    """Application configuration settings"""
    
    # App Settings
    APP_NAME: str = "SQL Runner API"
    VERSION: str = "1.0.0"
    DEBUG: bool = os.getenv("DEBUG", "False").lower() == "true"
    
    # Database Settings
    BASE_DIR: Path = Path(__file__).resolve().parent.parent
    DB_PATH: Path = BASE_DIR / "sql_runner.db"
    DATABASE_URL: str = f"sqlite:///{DB_PATH}"
    
    # Security Settings
    SECRET_KEY: str = os.getenv("SECRET_KEY", "your-super-secret-key")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24  # 24 hours
    
    # CORS Settings
    ALLOWED_ORIGINS: list = [
        "http://localhost:3000",
        "http://localhost:3001",
        "http://127.0.0.1:3000",
    ]
    
    # SQL Safety Settings
    READ_ONLY_MODE: bool = os.getenv("READ_ONLY_MODE", "True").lower() == "true"
    BLOCKED_SQL_KEYWORDS: list = [
        "INSERT", "UPDATE", "DELETE", "DROP", "ALTER", 
        "CREATE", "TRUNCATE", "REPLACE"
    ]
    
    # Query Settings
    MAX_QUERY_LENGTH: int = 5000
    MAX_PREVIEW_ROWS: int = 10
    MAX_HISTORY_ITEMS: int = 50

settings = Settings()