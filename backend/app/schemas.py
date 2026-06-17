from pydantic import BaseModel
from typing import Optional
# =========================
# STUDENT
# =========================

class StudentCreate(BaseModel):
    name: str
    mobile: str
    standard: Optional[str] = None
    batch: str
    joining_date: str


class StudentResponse(StudentCreate):
    id: int

    class Config:
        from_attributes = True


# =========================
# FEES
# =========================
class FeeCreate(BaseModel):
    student_name: str
    month: str
    amount: int
    status: str
    receipt_no: Optional[str] = ""


class FeeResponse(FeeCreate):
    id: int

    class Config:
        from_attributes = True


# =========================
# LOGIN
# =========================

class Login(BaseModel):
    username: str
    password: str
    

# =========================
# USERS
# =========================

class UserCreate(BaseModel):
    username: str
    password: str
    role: str


class UserResponse(UserCreate):
    id: int

    class Config:
        from_attributes = True
        
        
from datetime import datetime

class NoticeOut(BaseModel):
    id: int
    title: str
    message: str
    batch: str
    created_at: datetime

    class Config:
        from_attributes = True        