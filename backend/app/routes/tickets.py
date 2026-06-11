from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Ticket as TicketModel, Note as NoteModel
from ..schemas import Ticket as TicketSchema, TicketCreate, TicketUpdate, TicketSummary
from ..ticket_utils import generate_next_ticket_id

router = APIRouter(prefix="/tickets", tags=["tickets"])

@router.post("/", response_model=TicketSchema, status_code=status.HTTP_201_CREATED)
def create_ticket(ticket_data: TicketCreate, db: Session = Depends(get_db)):
    """
    Creates a new support ticket.
    Generates a sequential ticket ID, sets status to 'Open', and persists it.
    """
    try:
        # Generate next ID, e.g. TKT-001
        new_ticket_id = generate_next_ticket_id(db)
        
        # Instantiate model from validated schema data
        new_ticket = TicketModel(
            ticket_id=new_ticket_id,
            customer_name=ticket_data.customer_name,
            customer_email=ticket_data.customer_email,
            subject=ticket_data.subject,
            description=ticket_data.description,
            status="Open"
        )
        
        db.add(new_ticket)
        db.commit()
        db.refresh(new_ticket)
        return new_ticket
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create ticket: {str(e)}"
        )


@router.get("/", response_model=List[TicketSummary])
def get_tickets(
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by status (Open, In Progress, Closed)"),
    search: Optional[str] = Query(None, description="Search across ID, name, email, subject, description"),
    db: Session = Depends(get_db)
):
    """
    Lists support tickets.
    Supports search query parameter and status filter. Order by newest first.
    """
    query = db.query(TicketModel)
    
    # Apply status filter if provided
    if status_filter:
        query = query.filter(TicketModel.status == status_filter)
        
    # Apply search filter if provided
    if search:
        search_pattern = f"%{search}%"
        query = query.filter(
            (TicketModel.ticket_id.ilike(search_pattern)) |
            (TicketModel.customer_name.ilike(search_pattern)) |
            (TicketModel.customer_email.ilike(search_pattern)) |
            (TicketModel.subject.ilike(search_pattern)) |
            (TicketModel.description.ilike(search_pattern))
        )
        
    # Default sorting: Newest tickets first
    query = query.order_by(TicketModel.created_at.desc())
    
    return query.all()


@router.get("/{ticket_id}", response_model=TicketSchema)
def get_ticket(ticket_id: str, db: Session = Depends(get_db)):
    """
    Retrieves a single ticket and its associated timeline of notes.
    """
    ticket = db.query(TicketModel).filter(TicketModel.ticket_id == ticket_id).first()
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} was not found."
        )
    return ticket


@router.put("/{ticket_id}", response_model=TicketSchema)
def update_ticket(
    ticket_id: str,
    update_data: TicketUpdate,
    db: Session = Depends(get_db)
):
    """
    Updates the status of a ticket and/or appends a new internal note.
    Returns the updated ticket with the complete notes timeline.
    """
    ticket = db.query(TicketModel).filter(TicketModel.ticket_id == ticket_id).first()
    if not ticket:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Ticket with ID {ticket_id} was not found."
        )
        
    # Validate that at least one update parameter was provided
    if update_data.status is None and update_data.note_text is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Either 'status' or 'note_text' (or both) must be provided in the request body."
        )
        
    try:
        # Update status if provided
        if update_data.status is not None:
            ticket.status = update_data.status
            ticket.updated_at = datetime.utcnow()
            
        # Append internal note if provided
        if update_data.note_text is not None:
            new_note = NoteModel(
                ticket_id=ticket.ticket_id,
                note_text=update_data.note_text
            )
            db.add(new_note)
            ticket.updated_at = datetime.utcnow()
            
        db.commit()
        db.refresh(ticket)
        return ticket
    except Exception as e:
        db.rollback()
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update ticket: {str(e)}"
        )
