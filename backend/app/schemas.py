from pydantic import BaseModel, Field, validator
from typing import List, Optional, Any
from datetime import datetime


# ============= Auth Schemas =============

class UserRegister(BaseModel):
    """Schema for user registration"""
    username: str = Field(..., min_length=3, max_length=50)
    password: str = Field(..., min_length=6, max_length=100)
    
    @validator('username')
    def username_alphanumeric(cls, v):
        if not v.replace('_', '').isalnum():
            raise ValueError('Username must contain only alphanumeric characters and underscores')
        return v


class UserLogin(BaseModel):
    """Schema for user login"""
    username: str
    password: str


class UserResponse(BaseModel):
    """Schema for user response (without password)"""
    id: int
    username: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class TokenResponse(BaseModel):
    """Schema for token response"""
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


# ============= Query Schemas =============

class QueryRequest(BaseModel):
    """Schema for SQL query execution request"""
    sql: str = Field(..., min_length=1, max_length=5000)


class QueryResponse(BaseModel):
    """Schema for SQL query execution response"""
    columns: List[str]
    rows: List[List[Any]]
    row_count: int
    message: Optional[str] = None


# ============= Table Schemas =============

class TableListResponse(BaseModel):
    """Schema for list of tables"""
    tables: List[str]


class ColumnSchema(BaseModel):
    """Schema for table column information"""
    column: str
    type: str


class TableDetailResponse(BaseModel):
    """Schema for table details (schema + preview)"""
    table: str
    schema: List[ColumnSchema]
    preview_rows: List[dict]


# ============= History Schemas =============

class QueryHistoryResponse(BaseModel):
    """Schema for single query history item"""
    id: int
    sql_text: str
    created_at: datetime
    
    class Config:
        from_attributes = True


class QueryHistoryListResponse(BaseModel):
    """Schema for list of query history"""
    history: List[QueryHistoryResponse]
    total: int


# ============= Generic Response Schemas =============

class ErrorResponse(BaseModel):
    """Schema for error responses"""
    error: bool = True
    message: str
    detail: Optional[str] = None


class SuccessResponse(BaseModel):
    """Schema for success responses"""
    error: bool = False
    message: str
    data: Optional[Any] = None