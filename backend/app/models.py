from sqlalchemy import Column, Integer, String, Float, DateTime
from datetime import datetime
from .database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    username = Column(String)
    password = Column(String)
    role = Column(String)  # admin or student


class Student(Base):
    __tablename__ = "students"

    id = Column(Integer, primary_key=True)
    name = Column(String)
    mobile = Column(String)
    batch = Column(String)
    standard = Column(String)
    joining_date = Column(String)


class Fee(Base):
    __tablename__ = "fees"

    id = Column(Integer, primary_key=True, index=True)

    student_name = Column(String)
    month = Column(String)
    amount = Column(Integer)
    status = Column(String)

    receipt_no = Column(String)


class Notice(Base):
    __tablename__ = "notices"

    id = Column(Integer, primary_key=True)
    title = Column(String)
    message = Column(String)
    batch = Column(String)

    # Auto save date & time when notice is created
    created_at = Column(DateTime, default=datetime.utcnow)