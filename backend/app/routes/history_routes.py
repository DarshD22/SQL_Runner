from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from typing import Optional
from app.db import get_db
from app.models import User, QueryHistory
from app.schemas import QueryHistoryListResponse, QueryHistoryResponse
from app.auth import get_current_user
from app.config import settings

router = APIRouter()


@router.get("", response_model=QueryHistoryListResponse)
async def get_query_history(
    limit: Optional[int] = None,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get query history for the current user.
    
    Args:
        limit: Maximum number of history items to return (default: MAX_HISTORY_ITEMS)
        current_user: Authenticated user
        db: Database session
    
    Returns:
        QueryHistoryListResponse with list of query history items
    
    Raises:
        HTTPException 500: If database error occurs
    """
    try:
        # Set limit if not provided or exceeds max
        if limit is None or limit > settings.MAX_HISTORY_ITEMS:
            limit = settings.MAX_HISTORY_ITEMS
        
        # Query history for current user, ordered by most recent first
        history_items = (
            db.query(QueryHistory)
            .filter(QueryHistory.user_id == current_user.id)
            .order_by(QueryHistory.created_at.desc())
            .limit(limit)
            .all()
        )
        
        # Get total count
        total = (
            db.query(QueryHistory)
            .filter(QueryHistory.user_id == current_user.id)
            .count()
        )
        
        return QueryHistoryListResponse(
            history=[
                QueryHistoryResponse(
                    id=item.id,
                    sql_text=item.sql_text,
                    created_at=item.created_at
                )
                for item in history_items
            ],
            total=total
        )
    
    except SQLAlchemyError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to fetch query history: {str(e)}"
        )


@router.delete("/{history_id}")
async def delete_query_history(
    history_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Delete a specific query history item.
    
    Args:
        history_id: ID of the history item to delete
        current_user: Authenticated user
        db: Database session
    
    Returns:
        Success message
    
    Raises:
        HTTPException 404: If history item not found or doesn't belong to user
        HTTPException 500: If database error occurs
    """
    try:
        # Find the history item
        history_item = (
            db.query(QueryHistory)
            .filter(
                QueryHistory.id == history_id,
                QueryHistory.user_id == current_user.id
            )
            .first()
        )
        
        if not history_item:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Query history item not found"
            )
        
        # Delete the item
        db.delete(history_item)
        db.commit()
        
        return {"message": "Query history deleted successfully"}
    
    except HTTPException:
        raise
    
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete query history: {str(e)}"
        )


@router.delete("")
async def clear_query_history(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Clear all query history for the current user.
    
    Args:
        current_user: Authenticated user
        db: Database session
    
    Returns:
        Success message with count of deleted items
    
    Raises:
        HTTPException 500: If database error occurs
    """
    try:
        # Delete all history items for current user
        deleted_count = (
            db.query(QueryHistory)
            .filter(QueryHistory.user_id == current_user.id)
            .delete()
        )
        
        db.commit()
        
        return {
            "message": "Query history cleared successfully",
            "deleted_count": deleted_count
        }
    
    except SQLAlchemyError as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to clear query history: {str(e)}"
        )