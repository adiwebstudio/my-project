from fastapi import FastAPI, APIRouter, HTTPException, Depends, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import jwt
from passlib.context import CryptContext

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

SECRET_KEY = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
ALGORITHM = "HS256"
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    full_name: str
    role: str = "user"
    has_paid: bool = False
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserCreate(BaseModel):
    email: EmailStr
    password: str
    full_name: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Test(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    type: str
    description: str
    duration_minutes: int
    questions: List[dict]
    audio_url: Optional[str] = None
    passage: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class TestCreate(BaseModel):
    title: str
    type: str
    description: str
    duration_minutes: int
    questions: List[dict]
    audio_url: Optional[str] = None
    passage: Optional[str] = None

class TestSubmission(BaseModel):
    test_id: str
    answers: List[dict]

class UserProgress(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    user_id: str
    test_id: str
    score: float
    total_questions: int
    answers: List[dict]
    completed_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Job(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    title: str
    hospital: str
    location: str
    salary: str
    description: str
    requirements: List[str]
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class JobCreate(BaseModel):
    title: str
    hospital: str
    location: str
    salary: str
    description: str
    requirements: List[str]

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict) -> str:
    to_encode = data.copy()
    expire = datetime.now(timezone.utc) + timedelta(days=7)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        user_id = payload.get("sub")
        if user_id is None:
            raise HTTPException(status_code=401, detail="Invalid token")
        user = await db.users.find_one({"id": user_id}, {"_id": 0})
        if user is None:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid token")

async def get_admin_user(current_user: dict = Depends(get_current_user)):
    if current_user["role"] != "admin":
        raise HTTPException(status_code=403, detail="Admin access required")
    return current_user

@api_router.post("/auth/register")
async def register(user_data: UserCreate):
    existing = await db.users.find_one({"email": user_data.email}, {"_id": 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    user = User(
        email=user_data.email,
        full_name=user_data.full_name,
        role="user"
    )
    
    doc = user.model_dump()
    doc["password"] = hash_password(user_data.password)
    doc["created_at"] = doc["created_at"].isoformat()
    
    await db.users.insert_one(doc)
    
    token = create_access_token({"sub": user.id, "email": user.email})
    
    return {
        "user": user.model_dump(),
        "token": token
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({"email": credentials.email}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    if not verify_password(credentials.password, user["password"]):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_access_token({"sub": user["id"], "email": user["email"]})
    
    user.pop("password")
    
    return {
        "user": user,
        "token": token
    }

@api_router.get("/auth/me")
async def get_me(current_user: dict = Depends(get_current_user)):
    return current_user

@api_router.get("/tests", response_model=List[Test])
async def get_tests(current_user: dict = Depends(get_current_user)):
    tests = await db.tests.find({}, {"_id": 0}).to_list(1000)
    for test in tests:
        if isinstance(test.get('created_at'), str):
            test['created_at'] = datetime.fromisoformat(test['created_at'])
    return tests

@api_router.get("/tests/{test_id}")
async def get_test(test_id: str, current_user: dict = Depends(get_current_user)):
    test = await db.tests.find_one({"id": test_id}, {"_id": 0})
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    if isinstance(test.get('created_at'), str):
        test['created_at'] = datetime.fromisoformat(test['created_at'])
    return test

@api_router.post("/tests/{test_id}/submit")
async def submit_test(test_id: str, submission: TestSubmission, current_user: dict = Depends(get_current_user)):
    test = await db.tests.find_one({"id": test_id}, {"_id": 0})
    if not test:
        raise HTTPException(status_code=404, detail="Test not found")
    
    score = 0
    total = len(test["questions"])
    
    for i, answer in enumerate(submission.answers):
        if i < len(test["questions"]):
            correct_answer = test["questions"][i].get("correct_answer")
            if correct_answer and answer.get("answer") == correct_answer:
                score += 1
    
    progress = UserProgress(
        user_id=current_user["id"],
        test_id=test_id,
        score=score,
        total_questions=total,
        answers=submission.answers
    )
    
    doc = progress.model_dump()
    doc["completed_at"] = doc["completed_at"].isoformat()
    
    await db.progress.insert_one(doc)
    
    return {
        "score": score,
        "total": total,
        "percentage": (score / total * 100) if total > 0 else 0
    }

@api_router.get("/progress", response_model=List[UserProgress])
async def get_progress(current_user: dict = Depends(get_current_user)):
    progress = await db.progress.find({"user_id": current_user["id"]}, {"_id": 0}).to_list(1000)
    for p in progress:
        if isinstance(p.get('completed_at'), str):
            p['completed_at'] = datetime.fromisoformat(p['completed_at'])
    return progress

@api_router.get("/jobs", response_model=List[Job])
async def get_jobs():
    jobs = await db.jobs.find({}, {"_id": 0}).to_list(1000)
    for job in jobs:
        if isinstance(job.get('created_at'), str):
            job['created_at'] = datetime.fromisoformat(job['created_at'])
    return jobs

@api_router.post("/admin/tests", response_model=Test)
async def create_test(test_data: TestCreate, admin_user: dict = Depends(get_admin_user)):
    test = Test(**test_data.model_dump())
    doc = test.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.tests.insert_one(doc)
    return test

@api_router.put("/admin/tests/{test_id}", response_model=Test)
async def update_test(test_id: str, test_data: TestCreate, admin_user: dict = Depends(get_admin_user)):
    existing = await db.tests.find_one({"id": test_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Test not found")
    
    doc = test_data.model_dump()
    doc["id"] = test_id
    doc["created_at"] = existing.get("created_at")
    
    await db.tests.update_one({"id": test_id}, {"$set": doc})
    
    updated_test = await db.tests.find_one({"id": test_id}, {"_id": 0})
    if isinstance(updated_test.get('created_at'), str):
        updated_test['created_at'] = datetime.fromisoformat(updated_test['created_at'])
    return updated_test

@api_router.delete("/admin/tests/{test_id}")
async def delete_test(test_id: str, admin_user: dict = Depends(get_admin_user)):
    result = await db.tests.delete_one({"id": test_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Test not found")
    return {"message": "Test deleted successfully"}

@api_router.post("/admin/jobs", response_model=Job)
async def create_job(job_data: JobCreate, admin_user: dict = Depends(get_admin_user)):
    job = Job(**job_data.model_dump())
    doc = job.model_dump()
    doc["created_at"] = doc["created_at"].isoformat()
    await db.jobs.insert_one(doc)
    return job

@api_router.put("/admin/jobs/{job_id}", response_model=Job)
async def update_job(job_id: str, job_data: JobCreate, admin_user: dict = Depends(get_admin_user)):
    existing = await db.jobs.find_one({"id": job_id})
    if not existing:
        raise HTTPException(status_code=404, detail="Job not found")
    
    doc = job_data.model_dump()
    doc["id"] = job_id
    doc["created_at"] = existing.get("created_at")
    
    await db.jobs.update_one({"id": job_id}, {"$set": doc})
    
    updated_job = await db.jobs.find_one({"id": job_id}, {"_id": 0})
    if isinstance(updated_job.get('created_at'), str):
        updated_job['created_at'] = datetime.fromisoformat(updated_job['created_at'])
    return updated_job

@api_router.delete("/admin/jobs/{job_id}")
async def delete_job(job_id: str, admin_user: dict = Depends(get_admin_user)):
    result = await db.jobs.delete_one({"id": job_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Job not found")
    return {"message": "Job deleted successfully"}

@api_router.get("/admin/users")
async def get_all_users(admin_user: dict = Depends(get_admin_user)):
    users = await db.users.find({}, {"_id": 0, "password": 0}).to_list(1000)
    for user in users:
        if isinstance(user.get('created_at'), str):
            user['created_at'] = datetime.fromisoformat(user['created_at'])
    return users

@api_router.get("/admin/progress")
async def get_all_progress(admin_user: dict = Depends(get_admin_user)):
    progress = await db.progress.find({}, {"_id": 0}).to_list(1000)
    for p in progress:
        if isinstance(p.get('completed_at'), str):
            p['completed_at'] = datetime.fromisoformat(p['completed_at'])
    return progress

@api_router.post("/payment/mock-purchase")
async def mock_purchase(current_user: dict = Depends(get_current_user)):
    await db.users.update_one(
        {"id": current_user["id"]},
        {"$set": {"has_paid": True}}
    )
    return {"message": "Payment successful", "has_paid": True}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()