from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator

# --- Note Schemas ---

class NoteBase(BaseModel):
    note_text: str = Field(..., min_length=1, description="Content of the internal note")

class NoteCreate(NoteBase):
    pass

class Note(NoteBase):
    id: int
    ticket_id: str
    created_at: datetime

    class Config:
        from_attributes = True


# --- Ticket Schemas ---

class TicketBase(BaseModel):
    customer_name: str = Field(..., min_length=1, max_length=100, description="Customer's full name")
    customer_email: str = Field(..., description="Customer's email address")
    subject: str = Field(..., min_length=1, max_length=200, description="Subject of the support ticket")
    description: str = Field(..., min_length=1, description="Detailed explanation of the customer issue")

    @field_validator("customer_email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        # Simple email validation logic suitable for a beginner codebase
        value_stripped = value.strip()
        if "@" not in value_stripped or "." not in value_stripped.split("@")[-1]:
            raise ValueError("Please provide a valid email address.")
        return value_stripped

class TicketCreate(TicketBase):
    pass

class TicketUpdate(BaseModel):
    status: Optional[str] = Field(None, description="Updated ticket status ('Open', 'In Progress', 'Closed')")
    note_text: Optional[str] = Field(None, description="Optional note text to append to this ticket")

    @field_validator("status")
    @classmethod
    def validate_status(cls, value: Optional[str]) -> Optional[str]:
        if value is not None:
            allowed = ["Open", "In Progress", "Closed"]
            if value not in allowed:
                raise ValueError(f"Status must be one of {allowed}")
        return value

class Ticket(TicketBase):
    id: int
    ticket_id: str
    status: str
    created_at: datetime
    updated_at: datetime
    notes: List[Note] = []

    class Config:
        from_attributes = True
        
# For returning ticket summary in lists (doesn't fetch full notes timeline)
class TicketSummary(BaseModel):
    id: int
    ticket_id: str
    customer_name: str
    customer_email: str
    subject: str
    status: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
