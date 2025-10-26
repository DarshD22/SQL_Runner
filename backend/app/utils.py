import re
from typing import Dict, Any
from fastapi import HTTPException, status
from app.config import settings


def validate_sql_query(sql: str) -> None:
    """
    Validate SQL query for safety.
    Raises HTTPException if query contains blocked keywords (in READ_ONLY_MODE).
    """
    if not sql or not sql.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="SQL query cannot be empty"
        )
    
    if len(sql) > settings.MAX_QUERY_LENGTH:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Query too long. Maximum length is {settings.MAX_QUERY_LENGTH} characters"
        )
    
    # Check for blocked keywords if in READ_ONLY mode
    if settings.READ_ONLY_MODE:
        sql_upper = sql.upper()
        for keyword in settings.BLOCKED_SQL_KEYWORDS:
            # Use word boundary regex to avoid false positives
            pattern = r'\b' + re.escape(keyword) + r'\b'
            if re.search(pattern, sql_upper):
                raise HTTPException(
                    status_code=status.HTTP_403_FORBIDDEN,
                    detail=f"Operation not allowed: {keyword} statements are blocked in read-only mode"
                )


def create_error_response(message: str, status_code: int = 400) -> Dict[str, Any]:
    """Create a standardized error response"""
    return {
        "error": True,
        "message": message,
        "status_code": status_code
    }


def create_success_response(data: Any, message: str = "Success") -> Dict[str, Any]:
    """Create a standardized success response"""
    return {
        "error": False,
        "message": message,
        "data": data
    }


def sanitize_table_name(table_name: str) -> str:
    """
    Sanitize table name to prevent SQL injection.
    Only allows alphanumeric characters and underscores.
    """
    if not re.match(r'^[a-zA-Z0-9_]+$', table_name):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid table name. Only alphanumeric characters and underscores are allowed"
        )
    return table_name


def format_sql_error(error: Exception) -> str:
    """Format SQL error messages for user-friendly display"""
    error_str = str(error)
    
    # Common SQLite error patterns
    if "syntax error" in error_str.lower():
        return f"SQL Syntax Error: {error_str}"
    elif "no such table" in error_str.lower():
        return f"Table Not Found: {error_str}"
    elif "no such column" in error_str.lower():
        return f"Column Not Found: {error_str}"
    else:
        return f"Database Error: {error_str}"