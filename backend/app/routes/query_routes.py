from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from app.db import get_db, execute_raw_sql
from app.models import User, QueryHistory
from app.schemas import QueryRequest, QueryResponse
from app.auth import get_current_user
from app.utils import validate_sql_query, format_sql_error

router = APIRouter()


@router.post("/run", response_model=QueryResponse)
async def run_query(
    query_data: QueryRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Execute SQL query and return results.
    
    Args:
        query_data: QueryRequest with SQL string
        current_user: Authenticated user
        db: Database session
    
    Returns:
        QueryResponse with columns, rows, and row_count
    
    Raises:
        HTTPException 400/403: If query is invalid or contains blocked operations
        HTTPException 500: If database error occurs
    """
    sql = query_data.sql.strip()
    
    # Validate SQL query (checks for empty, length, and blocked keywords)
    validate_sql_query(sql)
    
    try:
        # Execute the SQL query
        result = execute_raw_sql(sql)
        
        # Save query to history
        try:
            history_entry = QueryHistory(
                user_id=current_user.id,
                sql_text=sql
            )
            db.add(history_entry)
            db.commit()
        except Exception as e:
            # If saving history fails, just log it but still return results
            print(f"Warning: Failed to save query history: {e}")
            db.rollback()
        
        return QueryResponse(**result)
    
    except SQLAlchemyError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=format_sql_error(e)
        )
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"An error occurred while executing the query: {str(e)}"
        )