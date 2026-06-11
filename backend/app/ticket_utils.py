from sqlalchemy.orm import Session
from sqlalchemy.sql import func
from .models import Ticket

def generate_next_ticket_id(db: Session) -> str:
    """
    Generates a sequential ticket ID in the format TKT-001, TKT-002, etc.
    It queries the maximum numeric ID currently in the database to ensure
    uniqueness, even if intermediate tickets are deleted.
    """
    # Query the maximum ID in the tickets table
    max_id = db.query(func.max(Ticket.id)).scalar()
    
    # If no tickets exist, start at 1. Otherwise, increment the max ID by 1.
    next_numeric_id = 1 if max_id is None else max_id + 1
    
    # Format the ID with leading zeros up to 3 digits (e.g., TKT-001, TKT-012, TKT-123)
    return f"TKT-{next_numeric_id:03d}"
