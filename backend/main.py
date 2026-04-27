from fastapi import FastAPI, HTTPException, Depends, Request
from pydantic import BaseModel
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from jose import jwt
from passlib.context import CryptContext
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from database import SessionLocal, engine
import models

app = FastAPI()

models.Base.metadata.create_all(bind=engine)

# =====================
# CONFIG
# =====================
SECRET_KEY = "secret"
ALGORITHM = "HS256"

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

# =====================
# DATABASE
# =====================
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# =====================
# PASSWORD
# =====================
def hash_password(password: str):
    return pwd_context.hash(password[:72])

def verify_password(plain: str, hashed: str):
    return pwd_context.verify(plain[:72], hashed)

# =====================
# JWT VERIFY
# =====================
def verify_token(credentials: HTTPAuthorizationCredentials = Depends(security)):
    token = credentials.credentials
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        return payload
    except:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

# =====================
# SCHEMAS
# =====================
class RegisterRequest(BaseModel):
    email: str
    password: str
    role: str
    name: str = None
    emp_id: str = None
    salary: int = None
    location: str = None

class LoginRequest(BaseModel):
    email: str
    password: str

class EmployeeUpdate(BaseModel):
    name: str
    emp_id: str
    salary: int
    location: str

# =====================
# CORS
# =====================
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =====================
# REGISTER
# =====================
@app.post("/register")
def register(data: RegisterRequest, db: Session = Depends(get_db)):

    existing = db.query(models.User).filter(models.User.email == data.email).first()
    if existing:
        raise HTTPException(status_code=400, detail="Email already exists")

    user = models.User(
        email=data.email,
        password=hash_password(data.password),
        role=data.role
    )

    db.add(user)
    db.commit()
    db.refresh(user)

    if data.role == "employee":
        emp = models.Employee(
            user_id=user.id,
            name=data.name,
            emp_id=data.emp_id,
            salary=data.salary,
            location=data.location
        )
        db.add(emp)
        db.commit()

    return {"message": "Registered successfully"}

# =====================
# LOGIN
# =====================
@app.post("/login")
def login(data: LoginRequest, db: Session = Depends(get_db)):

    user = db.query(models.User).filter(models.User.email == data.email).first()

    if not user or not verify_password(data.password, user.password):
        raise HTTPException(status_code=401, detail="Invalid credentials")

    token = jwt.encode(
        {"user_id": user.id, "role": user.role},
        SECRET_KEY,
        algorithm=ALGORITHM
    )

    return {
        "access_token": token,
        "role": user.role
    }

# =====================
# GET EMPLOYEES (DUAL MODE)
# =====================
@app.get("/employees")
def get_employees(request: Request, db: Session = Depends(get_db)):

    auth_header = request.headers.get("Authorization")

    # ✅ Swagger / No token → show all
    if not auth_header:
        return db.query(models.Employee).all()

    # ✅ Token present → secure logic
    try:
        token = auth_header.split(" ")[1]
        user = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
    except:
        raise HTTPException(status_code=401, detail="Invalid token")

    if user["role"] == "admin":
        return db.query(models.Employee).all()

    return db.query(models.Employee).filter(
        models.Employee.user_id == user["user_id"]
    ).all()

# =====================
# UPDATE
# =====================
@app.put("/employees/{id}")
def update_employee(
    id: int,
    emp: EmployeeUpdate,
    user=Depends(verify_token),
    db: Session = Depends(get_db)
):

    e = db.query(models.Employee).filter(models.Employee.id == id).first()

    if not e:
        raise HTTPException(status_code=404, detail="Employee not found")

    if user["role"] == "employee" and e.user_id != user["user_id"]:
        raise HTTPException(status_code=403, detail="Not allowed")

    e.name = emp.name
    e.emp_id = emp.emp_id
    e.salary = emp.salary
    e.location = emp.location

    db.commit()

    return {"message": "Updated"}

# =====================
# DELETE
# =====================
@app.delete("/employees/{id}")
def delete_employee(
    id: int,
    user=Depends(verify_token),
    db: Session = Depends(get_db)
):

    if user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Only admin allowed")

    e = db.query(models.Employee).filter(models.Employee.id == id).first()

    if not e:
        raise HTTPException(status_code=404, detail="Not found")

    db.delete(e)
    db.commit()

    return {"message": "Deleted"}