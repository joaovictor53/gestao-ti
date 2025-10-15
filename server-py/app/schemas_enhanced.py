from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime
from .models_enhanced import UserRoleEnum, TicketStatusEnum, TicketPriorityEnum, NotificationTypeEnum

# Department Schemas
class DepartmentBase(BaseModel):
    name: str
    description: Optional[str] = None
    active: bool = True

class DepartmentCreate(DepartmentBase):
    pass

class DepartmentUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    active: Optional[bool] = None

class Department(DepartmentBase):
    id: int
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True

# User Schemas
class UserBase(BaseModel):
    name: str
    email: EmailStr
    role: UserRoleEnum = UserRoleEnum.USUARIO
    department_id: Optional[int] = None
    active: bool = True

class UserCreate(UserBase):
    pass

class UserUpdate(BaseModel):
    name: Optional[str] = None
    email: Optional[EmailStr] = None
    role: Optional[UserRoleEnum] = None
    department_id: Optional[int] = None
    active: Optional[bool] = None

class UserSimple(BaseModel):
    id: int
    name: str
    email: str
    role: UserRoleEnum
    
    class Config:
        from_attributes = True

class User(UserBase):
    id: int
    created_at: datetime
    updated_at: datetime
    department: Optional[Department] = None
    
    class Config:
        from_attributes = True

# Ticket Comment Schemas
class TicketCommentBase(BaseModel):
    content: str
    is_internal: bool = False

class TicketCommentCreate(TicketCommentBase):
    ticket_id: int
    user_id: int

class TicketCommentUpdate(BaseModel):
    content: Optional[str] = None
    is_internal: Optional[bool] = None

class TicketComment(TicketCommentBase):
    id: int
    ticket_id: int
    user_id: int
    created_at: datetime
    updated_at: datetime
    user: Optional[UserSimple] = None
    
    class Config:
        from_attributes = True

# Ticket Schemas
class TicketBase(BaseModel):
    title: str
    description: str
    priority: TicketPriorityEnum = TicketPriorityEnum.MEDIA
    department_id: Optional[int] = None

class TicketCreate(TicketBase):
    created_by_id: int

class TicketUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    status: Optional[TicketStatusEnum] = None
    priority: Optional[TicketPriorityEnum] = None
    assigned_to_id: Optional[int] = None
    department_id: Optional[int] = None

class TicketSimple(BaseModel):
    id: int
    title: str
    status: TicketStatusEnum
    priority: TicketPriorityEnum
    created_at: datetime
    
    class Config:
        from_attributes = True

class Ticket(TicketBase):
    id: int
    status: TicketStatusEnum
    created_by_id: int
    assigned_to_id: Optional[int] = None
    created_at: datetime
    updated_at: datetime
    resolved_at: Optional[datetime] = None
    closed_at: Optional[datetime] = None
    
    # Relationships
    created_by: Optional[UserSimple] = None
    assigned_to: Optional[UserSimple] = None
    department: Optional[Department] = None
    comments: List[TicketComment] = []
    
    class Config:
        from_attributes = True

# Notification Schemas
class NotificationBase(BaseModel):
    type: NotificationTypeEnum
    title: str
    message: str

class NotificationCreate(NotificationBase):
    user_id: int
    ticket_id: Optional[int] = None

class NotificationUpdate(BaseModel):
    read: bool

class Notification(NotificationBase):
    id: int
    user_id: int
    ticket_id: Optional[int] = None
    read: bool
    created_at: datetime
    ticket: Optional[TicketSimple] = None
    
    class Config:
        from_attributes = True

# Statistics Schemas
class TicketStats(BaseModel):
    total: int
    aberto: int
    em_andamento: int
    resolvido: int
    fechado: int
    por_prioridade: dict
    por_departamento: dict

class UserStats(BaseModel):
    total_users: int
    active_users: int
    by_role: dict
    by_department: dict

# Dashboard Schema
class Dashboard(BaseModel):
    ticket_stats: TicketStats
    user_stats: UserStats
    recent_tickets: List[TicketSimple]
    my_tickets: List[TicketSimple]
    unread_notifications: int