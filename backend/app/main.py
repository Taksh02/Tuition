from fastapi import FastAPI, Depends, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import pandas as pd
import requests
from pydantic import BaseModel

from .database import Base, engine, SessionLocal
from .models import Student, Fee, User, Notice
from datetime import datetime
import pytz
from .schemas import (
    StudentCreate,
    FeeCreate,
    Login,
    UserCreate
)

# =========================
# CREATE TABLES
# =========================

Base.metadata.create_all(bind=engine)

app = FastAPI()

# =========================
# CORS
# =========================

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =========================
# DATABASE SESSION
# =========================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# =========================
# STUDENTS
# =========================

@app.get("/students")
def get_students(db: Session = Depends(get_db)):
    return db.query(Student).all()


@app.post("/students")
def create_student(
    student: StudentCreate,
    db: Session = Depends(get_db)
):
    new_student = Student(
    name=student.name,
    mobile=student.mobile,
    standard=student.standard,
    batch=student.batch,
    joining_date=student.joining_date
)
    db.add(new_student)
    db.commit()
    db.refresh(new_student)
    return new_student

@app.put("/students/{id}")
def update_student(
    id: int,
    student: StudentCreate,
    db: Session = Depends(get_db)
):
    db_student = db.query(Student).filter(Student.id == id).first()

    if not db_student:
        return {"message": "Student Not Found"}

    db_student.name = student.name
    db_student.mobile = student.mobile
    db_student.standard = student.standard
    db_student.batch = student.batch
    db_student.joining_date = student.joining_date
    db.commit()
    return {"message": "Student Updated"}


@app.delete("/students/{student_id}")
def delete_student(
    student_id: int,
    db: Session = Depends(get_db)
):
    student = db.query(Student).filter(Student.id == student_id).first()
    if student:
        db.delete(student)
        db.commit()
    return {"message": "Deleted"}

# =========================
# IMPORT STUDENTS EXCEL
# =========================

@app.post("/students/import")
async def import_students(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    try:
        df = pd.read_excel(file.file)
        for _, row in df.iterrows():
            student = Student(
                name=str(row["Name"]).strip(),
                mobile=str(row["Mobile"]).strip(),
                standard=str(row["Standard"]).strip(),
                batch=str(row["Batch"]).strip(),
                joining_date=str(row["Joining_Date"]).strip()
            )
            db.add(student)
        db.commit()
        return {
            "success": True,
            "message": f"{len(df)} Students Imported Successfully"
        }
    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }

# =========================
# FEES
# =========================

@app.get("/fees")
def get_fees(db: Session = Depends(get_db)):
    return db.query(Fee).all()


@app.post("/fees")
def add_fee(
    fee: FeeCreate,
    db: Session = Depends(get_db)
):
    new_fee = Fee(
        student_name=fee.student_name,
        month=fee.month,
        amount=fee.amount,
        status=fee.status,
        receipt_no=fee.receipt_no
    )
    db.add(new_fee)
    db.commit()
    db.refresh(new_fee)
    return new_fee


@app.delete("/fees/{fee_id}")
def delete_fee(
    fee_id: int,
    db: Session = Depends(get_db)
):
    fee = db.query(Fee).filter(Fee.id == fee_id).first()
    if fee:
        db.delete(fee)
        db.commit()
    return {"message": "Deleted"}


@app.put("/fees/{fee_id}")
def update_fee(
    fee_id: int,
    fee: FeeCreate,
    db: Session = Depends(get_db)
):
    db_fee = db.query(Fee).filter(Fee.id == fee_id).first()
    db_fee.student_name = fee.student_name
    db_fee.month = fee.month
    db_fee.amount = fee.amount
    db_fee.status = fee.status
    db.commit()
    return {"message": "Fee Updated"}

# =========================
# DASHBOARD
# =========================

@app.get("/dashboard")
def dashboard(db: Session = Depends(get_db)):
    total_students = db.query(Student).count()
    total_fees = db.query(Fee).count()
    paid_amount = sum(
        fee.amount
        for fee in db.query(Fee).all()
        if fee.status == "Paid"
    )
    return {
        "students": total_students,
        "fees": total_fees,
        "revenue": paid_amount
    }

# =========================
# LOGIN (ADMIN ONLY)
# =========================

@app.post("/login")
def login(
    user: Login,
    db: Session = Depends(get_db)
):
    admin = db.query(User).filter(
        User.username == user.username,
        User.password == user.password
    ).first()

    if admin:
        return {"success": True, "role": "admin"}

    return {"success": False}

# =========================
# WHATSAPP (whatsapp-web.js)
# NOTE: Make sure Node.js whatsapp service is running on port 3001
# Run: node whatsapp-service/server.js
# =========================

WHATSAPP_SERVICE = "http://localhost:3001"

class WhatsAppMessage(BaseModel):
    mobile: str
    message: str


@app.post("/send-whatsapp")
def send_whatsapp(data: WhatsAppMessage):
    try:
        response = requests.post(
            f"{WHATSAPP_SERVICE}/send",
            json={
                "mobile": data.mobile,
                "message": data.message
            }
        )
        return response.json()
    except Exception as e:
        return {"success": False, "error": str(e)}


# =========================
# SEND FEE RECEIPT MESSAGE
# =========================

@app.post("/send-fee-message/{student_id}")
def send_fee_message(
    student_id: int,
    db: Session = Depends(get_db)
):
    student = db.query(Student).filter(Student.id == student_id).first()

    if not student:
        return {"success": False, "message": "Student not found"}

    fee = db.query(Fee).filter(
        Fee.student_name == student.name,
        Fee.status == "Paid"
    ).order_by(Fee.id.desc()).first()

    try:
        response = requests.post(
            f"{WHATSAPP_SERVICE}/send-fee",
            json={
                "name": student.name,
                "mobile": student.mobile,
                "amount": str(fee.amount) if fee else "N/A",
                "month": fee.month if fee else "N/A",
                "receipt_no": str(fee.receipt_no) if fee else str(student.id)
            }
        )
        return response.json()
    except Exception as e:
        return {"success": False, "error": str(e)}


# =========================
# SEND FEE REMINDERS (Unpaid)
# =========================

@app.post("/send-reminders")
def send_reminders(db: Session = Depends(get_db)):
    unpaid_fees = db.query(Fee).filter(Fee.status == "Unpaid").all()

    sent = 0
    failed = 0

    for fee in unpaid_fees:
        student = db.query(Student).filter(
            Student.name == fee.student_name
        ).first()

        if student:
            try:
                requests.post(
                    f"{WHATSAPP_SERVICE}/send-reminder",
                    json={
                        "name": student.name,
                        "mobile": student.mobile,
                        "month": fee.month,
                        "amount": str(fee.amount)
                    }
                )
                sent += 1
            except:
                failed += 1

    return {"success": True, "sent": sent, "failed": failed}


# =========================
# SEND NOTICE TO ALL STUDENTS
# =========================

@app.post("/send-notice-batch")
def send_notice_batch(data: dict, db: Session = Depends(get_db)):
    batch = data["batch"]

    students = db.query(Student).filter(
        Student.batch == batch
    ).all()

    mobiles = [student.mobile for student in students]

    if not mobiles:
        return {
            "success": False,
            "message": "No students found in this batch"
        }

    try:
        response = requests.post(
            f"{WHATSAPP_SERVICE}/send-notice",
            json={
                "mobiles": mobiles,
                "title": data["title"],
                "message": data["message"]
            }
        )

        return response.json()

    except Exception as e:
        return {
            "success": False,
            "error": str(e)
        }
        

# =========================
# USERS
# =========================

@app.get("/users")
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()


@app.post("/create-admin")
def create_admin(db: Session = Depends(get_db)):
    user = User(
        username="admin",
        password="admin123",
        role="admin"
    )
    db.add(user)
    db.commit()
    return {"message": "Admin Created"}


# =========================
# NOTICES
# =========================

@app.get("/notices")
def get_notices(db: Session = Depends(get_db)):
    return db.query(Notice).all()


@app.post("/notices")
def create_notice(data: dict, db: Session = Depends(get_db)):
    
    ist = pytz.timezone("Asia/Kolkata")

    notice = Notice(

        title=data["title"],

        message=data["message"],

        batch=data["batch"],

        created_at=datetime.now(ist)

    )

    db.add(notice)

    db.commit()

    db.refresh(notice)

    return notice

@app.delete("/notices/{notice_id}")
def delete_notice(
    notice_id: int,
    db: Session = Depends(get_db)
):
    notice = db.query(Notice).filter(
        Notice.id == notice_id
    ).first()

    if not notice:
        return {"message": "Notice Not Found"}

    db.delete(notice)
    db.commit()

    return {"message": "Notice Deleted"}