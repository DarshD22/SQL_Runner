from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import StaticPool
from typing import Generator
from app.config import settings
from app.models import Base

# Create SQLAlchemy engine
# Use StaticPool for SQLite to avoid threading issues
engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
    echo=settings.DEBUG
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def get_db() -> Generator[Session, None, None]:
    """
    Dependency function to get database session.
    Usage: db: Session = Depends(get_db)
    """
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db() -> None:
    """
    Initialize database:
    1. Create all tables from models (User, QueryHistory)
    2. Create sample tables if they don't exist (Customers, Orders, Shippings)
    3. Insert sample data if tables are empty
    """
    # Create all tables defined in models
    Base.metadata.create_all(bind=engine)
    
    # Create sample data tables
    create_sample_tables()
    print("✓ Database tables initialized")


def create_sample_tables() -> None:
    """Create sample tables (Customers, Orders, Shippings) with data"""
    with engine.connect() as conn:
        # Check if Customers table exists
        result = conn.execute(text(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='Customers'"
        ))
        
        if not result.fetchone():
            # Create Customers table
            conn.execute(text("""
                CREATE TABLE Customers (
                    customer_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    first_name VARCHAR(100),
                    last_name VARCHAR(100),
                    age INTEGER,
                    country VARCHAR(100)
                )
            """))
            
            # Insert sample data
            conn.execute(text("""
                INSERT INTO Customers (first_name, last_name, age, country) VALUES
                ('John', 'Doe', 31, 'USA'),
                ('Robert', 'Luna', 22, 'USA'),
                ('David', 'Robinson', 22, 'UK'),
                ('John', 'Reinhardt', 25, 'UK'),
                ('Betty', 'Doe', 28, 'UAE'),
                ('Jane', 'Smith', 35, 'Canada'),
                ('Maria', 'Garcia', 29, 'Spain'),
                ('Ahmed', 'Khan', 42, 'UAE'),
                ('Liu', 'Wei', 38, 'China'),
                ('Sophie', 'Dubois', 27, 'France')
            """))
            conn.commit()
            print("✓ Customers table created with sample data")
        
        # Check if Orders table exists
        result = conn.execute(text(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='Orders'"
        ))
        
        if not result.fetchone():
            # Create Orders table
            conn.execute(text("""
                CREATE TABLE Orders (
                    order_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    item VARCHAR(100),
                    amount INTEGER,
                    customer_id INTEGER,
                    FOREIGN KEY (customer_id) REFERENCES Customers(customer_id)
                )
            """))
            
            # Insert sample data
            conn.execute(text("""
                INSERT INTO Orders (item, amount, customer_id) VALUES
                ('Keyboard', 400, 1),
                ('Mouse', 300, 1),
                ('Monitor', 12000, 3),
                ('Keyboard', 400, 4),
                ('Mouse', 300, 5),
                ('Laptop', 55000, 2),
                ('Headphones', 1500, 6),
                ('USB Cable', 200, 7),
                ('Webcam', 3500, 8),
                ('Desk Lamp', 800, 9)
            """))
            conn.commit()
            print("✓ Orders table created with sample data")
        
        # Check if Shippings table exists
        result = conn.execute(text(
            "SELECT name FROM sqlite_master WHERE type='table' AND name='Shippings'"
        ))
        
        if not result.fetchone():
            # Create Shippings table
            conn.execute(text("""
                CREATE TABLE Shippings (
                    shipping_id INTEGER PRIMARY KEY AUTOINCREMENT,
                    status VARCHAR(100),
                    customer INTEGER
                )
            """))
            
            # Insert sample data
            conn.execute(text("""
                INSERT INTO Shippings (status, customer) VALUES
                ('Pending', 1),
                ('Delivered', 2),
                ('Shipped', 3),
                ('Delivered', 4),
                ('Pending', 5),
                ('Shipped', 6),
                ('Delivered', 7),
                ('Pending', 8),
                ('Shipped', 9),
                ('Delivered', 10)
            """))
            conn.commit()
            print("✓ Shippings table created with sample data")


def execute_raw_sql(sql: str) -> dict:
    """
    Execute raw SQL query and return results.
    Returns dict with columns, rows, and row_count.
    """
    with engine.connect() as conn:
        result = conn.execute(text(sql))
        
        # Check if it's a SELECT query (has results)
        if result.returns_rows:
            columns = list(result.keys())
            rows = [list(row) for row in result.fetchall()]
            return {
                "columns": columns,
                "rows": rows,
                "row_count": len(rows)
            }
        else:
            # For non-SELECT queries (if read-only mode is off)
            conn.commit()
            return {
                "columns": [],
                "rows": [],
                "row_count": result.rowcount,
                "message": f"Query executed successfully. Rows affected: {result.rowcount}"
            }