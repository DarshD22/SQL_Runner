from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError
from typing import List
from app.db import get_db, engine
from app.models import User
from app.schemas import TableListResponse, TableDetailResponse, ColumnSchema
from app.auth import get_current_user
from app.utils import sanitize_table_name
from app.config import settings

router = APIRouter()


@router.get("", response_model=TableListResponse)
async def get_tables(current_user: User = Depends(get_current_user)):
    """
    Get list of all tables in the database.
    Excludes system tables (users, query_history, sqlite_*).
    
    Args:
        current_user: Authenticated user
    
    Returns:
        TableListResponse with list of table names
    
    Raises:
        HTTPException 500: If database error occurs
    """
    try:
        with engine.connect() as conn:
            result = conn.execute(text("""
                SELECT name FROM sqlite_master 
                WHERE type='table' 
                AND name NOT LIKE 'sqlite_%'
                AND name NOT IN ('users', 'query_history')
                ORDER BY name
            """))
            
            tables = [row[0] for row in result.fetchall()]
            
            return TableListResponse(tables=tables)
    
    except SQLAlchemyError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch tables: {str(e)}"
        )


@router.get("/{table_name}", response_model=TableDetailResponse)
async def get_table_details(
    table_name: str,
    current_user: User = Depends(get_current_user)
):
    """
    Get table schema and preview rows for a specific table.
    
    Args:
        table_name: Name of the table
        current_user: Authenticated user
    
    Returns:
        TableDetailResponse with schema and preview rows
    
    Raises:
        HTTPException 400: If table name is invalid
        HTTPException 404: If table not found
        HTTPException 500: If database error occurs
    """
    # Sanitize table name to prevent SQL injection
    table_name = sanitize_table_name(table_name)
    
    try:
        with engine.connect() as conn:
            # Check if table exists
            check_table = conn.execute(text("""
                SELECT name FROM sqlite_master 
                WHERE type='table' AND name = :table_name
            """), {"table_name": table_name})
            
            if not check_table.fetchone():
                raise HTTPException(
                    status_code=status.HTTP_404_NOT_FOUND,
                    detail=f"Table '{table_name}' not found"
                )
            
            # Get table schema using PRAGMA
            schema_result = conn.execute(text(f"PRAGMA table_info({table_name})"))
            schema_rows = schema_result.fetchall()
            
            # Format schema information
            schema = [
                ColumnSchema(
                    column=row[1],  # column name
                    type=row[2]      # column type
                )
                for row in schema_rows
            ]
            
            # Get preview rows (limited)
            preview_query = f"SELECT * FROM {table_name} LIMIT {settings.MAX_PREVIEW_ROWS}"
            preview_result = conn.execute(text(preview_query))
            
            # Convert rows to list of dictionaries
            columns = list(preview_result.keys())
            preview_rows = [
                dict(zip(columns, row))
                for row in preview_result.fetchall()
            ]
            
            return TableDetailResponse(
                table=table_name,
                schema=schema,
                preview_rows=preview_rows
            )
    
    except HTTPException:
        raise
    
    except SQLAlchemyError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch table details: {str(e)}"
        )
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred: {str(e)}"
        )