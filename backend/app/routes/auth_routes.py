from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError
from app.db import get_db
from app.models import User
from app.schemas import UserRegister, UserLogin, UserResponse, TokenResponse
from app.auth import (
    hash_password, 
    authenticate_user, 
    create_access_token,
    get_current_user
)

router = APIRouter()


@router.post("/register", response_model=UserResponse, status_code=status.HTTP_201_CREATED)
async def register(user_data: UserRegister, db: Session = Depends(get_db)):
    """
    Register a new user.
    
    Args:
        user_data: UserRegister schema with username and password
        db: Database session
    
    Returns:
        UserResponse with created user details
    
    Raises:
        HTTPException 400: If username already exists
    """
    # Check if user already exists
    existing_user = db.query(User).filter(User.username == user_data.username).first()
    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )
    
    # Create new user
    try:
        new_user = User(
            username=user_data.username,
            password_hash=hash_password(user_data.password)
        )
        db.add(new_user)
        db.commit()
        db.refresh(new_user)
        
        return new_user
    
    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username already registered"
        )


@router.post("/login", response_model=TokenResponse)
async def login(user_data: UserLogin, response: Response, db: Session = Depends(get_db)):
    """
    Authenticate user and return access token.
    
    Args:
        user_data: UserLogin schema with username and password
        response: FastAPI Response object (to set cookies)
        db: Database session
    
    Returns:
        TokenResponse with access token and user details
    
    Raises:
        HTTPException 401: If credentials are invalid
    """
    # Authenticate user
    user = authenticate_user(db, user_data.username, user_data.password)
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect username or password",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Create access token
    access_token = create_access_token(data={"sub": user.username})
    
    # Optional: Set HttpOnly cookie (commented out, can be enabled)
    # response.set_cookie(
    #     key="access_token",
    #     value=f"Bearer {access_token}",
    #     httponly=True,
    #     max_age=settings.ACCESS_TOKEN_EXPIRE_MINUTES * 60,
    #     samesite="lax"
    # )
    
    return TokenResponse(
        access_token=access_token,
        token_type="bearer",
        user=UserResponse(
            id=user.id,
            username=user.username,
            created_at=user.created_at
        )
    )


@router.post("/logout")
async def logout(response: Response):
    """
    Logout user by clearing the access token cookie.
    
    Note: If using token-based auth (not cookies), client should
    simply delete the token from local storage.
    """
    response.delete_cookie(key="access_token")
    return {"message": "Successfully logged out"}


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(current_user: User = Depends(get_current_user)):
    """
    Get current authenticated user information.
    
    Args:
        current_user: Current authenticated user (from JWT token)
    
    Returns:
        UserResponse with current user details
    """
    return current_user