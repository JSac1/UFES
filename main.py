from datetime import datetime, timedelta
from typing import Optional, List
import typing
from fastapi import FastAPI, Depends, HTTPException, Header, Request
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import Field, SQLModel, select
from sqlalchemy.ext.asyncio import create_async_engine
from sqlmodel.ext.asyncio.session import AsyncSession
import bcrypt
from contextlib import asynccontextmanager
from apscheduler.schedulers.background import BackgroundScheduler
import uuid

# TODO: ATTACH SESSION RENEW FUNCTION TO ALL ENDPOINTS THAT REQUIRE AUTH (EXCEPT LOGIN) TO EXTEND SESSION ON ACTIVITY

sessions = {}  # {"session_id": {"username": "...", "created_at": datetime, "expires_at": datetime}}
question_cache = {}  # {"form_id": [Question, Question, ...]}
department_form_cache = {}  # {"department": form_id}
scheduler = BackgroundScheduler()

def generate_session(username: str, student_id: str, id: int, user_type: str) -> str:
    """Generate a session ID with expiration time"""
    session_id = str(uuid.uuid4())
    sessions[session_id] = {
        "username": username,
        "id": id,
        "type_id": student_id,
        "user_type": user_type,
        "created_at": datetime.utcnow(),
        "last_active": datetime.utcnow(),
        "running_eval": {}
    }
    return session_id

def is_session_valid(session_id: str) -> bool:
    """Check if session exists and is not expired"""
    if session_id not in sessions:
        return False
    if datetime.utcnow() - sessions[session_id]["last_active"] > timedelta(minutes=30):
        del sessions[session_id]  # Clean up expired session
        return False
    return True

def get_valid_session(authorization: str) -> tuple[str, dict]:
    """Extract and validate session from authorization header
    Returns: (session_id, session_data)
    Raises: HTTPException if invalid
    """
    if not authorization:
        raise HTTPException(status_code=400, detail="Authorization header missing")
    
    try:
        session_id = authorization.split(" ")[1]
    except IndexError:
        raise HTTPException(status_code=400, detail="Invalid authorization format")
    
    if not is_session_valid(session_id):
        raise HTTPException(status_code=401, detail="Invalid or expired session")
    
    # Update last active time
    sessions[session_id]["last_active"] = datetime.utcnow()
    
    return session_id, sessions[session_id]

def cleanup_expired_sessions():
    """Remove expired sessions (runs periodically)"""
    now = datetime.utcnow()
    expired = [sid for sid, data in sessions.items() 
               if now - data.get("last_active") > timedelta(minutes=30)]
    for sid in expired:
        del sessions[sid]
    if expired:
        print(f"[Session Cleanup] Removed {len(expired)} expired sessions")

def remove_sensitive_fields(data):
    """Remove sensitive fields from database records before sending to frontend"""
    if isinstance(data, list):
        return [remove_sensitive_fields(item) for item in data]
    
    if hasattr(data, "__dict__"):
        # SQLModel object
        result = {}
        for key, value in data.__dict__.items():
            if key not in ["password_hash", "password"]:
                result[key] = value
        return result
    elif isinstance(data, dict):
        return {k: v for k, v in data.items() if k not in ["password_hash", "password"]}
    return data

class Credentials(SQLModel):
    """Model for login credentials posted by client"""
    email: str
    password: str
    user_type: str  

class StudentCreate(SQLModel):
    email: str
    name: str
    year: int   
    program: str
    block_sec_code: str
    student_id: int
    password: str

class FacultyCreate(SQLModel):
    email: str
    name: str
    department: str
    position: str
    password: str

class AdminCreate(SQLModel):
    email: str
    name: str
    password: str

class Student(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    student_id: int = Field(unique=True)
    email: str = Field(unique=True, index=True)
    name: str
    year: int   
    program: str
    block_sec_code: str
    password_hash: str

class Faculty(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    name: str
    department: str
    position: str
    password_hash: str
    
class Forms(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    title: str

class Question(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    form_id: int = Field(foreign_key="forms.id")
    question: str
    type: str
    choices: Optional[str] = None
    is_required: bool = False
    category: Optional[str] = None

class Classes(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    faculty_id: int = Field(foreign_key="faculty.id")
    subject_code: str
    subject_name: str
    block_sec_code: str

class FormMap(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    department: str
    form_id: int = Field(foreign_key="forms.id")

class Response(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    evaluation_id: int = Field(foreign_key="evaluation.evaluation_id")
    question_id: int = Field(foreign_key="question.id")
    rating: int
    remarks: Optional[str] = None

class Evaluation(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    evaluation_id: str = Field(unique=True)
    student_id: int = Field(foreign_key="student.id")
    faculty_id: int = Field(foreign_key="faculty.id")
    subject_code: str = Field(foreign_key="classes.subject_code")
    form_id: int = Field(foreign_key="forms.id")    

class Admin(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    email: str = Field(unique=True, index=True)
    name: str
    password_hash: str

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    async with engine.begin() as conn:
        await conn.run_sync(SQLModel.metadata.create_all)
    print("[Startup] Database tables ensured")
    scheduler.add_job(cleanup_expired_sessions, "interval", minutes=5, id="cleanup_sessions")
    scheduler.start()
    print("[Scheduler] Session cleanup scheduler started (runs every 5 minutes)")
    yield
    # Shutdown
    scheduler.shutdown()
    print("[Scheduler] Session cleanup scheduler stopped")

app = FastAPI(lifespan=lifespan)

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3001", "http://127.0.0.1:5173", "https://ufes.devthos.xyz"],  # Vite and React dev servers
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

connect_args = {"check_same_thread": False}
engine = create_async_engine("sqlite+aiosqlite:///data.db", connect_args=connect_args)

async def get_session():
    async with AsyncSession(engine) as session:
        yield session

def hash_password(password: str) -> str:
    """Hash a password for storage"""
    # Validate password length (bcrypt limit is 72 bytes)
    if len(password.encode('utf-8')) > 72:
        raise ValueError(f"Password is too long. Maximum 72 bytes allowed, got {len(password.encode('utf-8'))} bytes")
    return bcrypt.hashpw(password.encode('utf-8')[:72], bcrypt.gensalt()).decode('utf-8')

@app.get("/")
async def read_root():
    return {"Hello": "World"}

class createEvaluationRequest(SQLModel):
    faculty_id: int
    subject_code: str
    block_sec_code: str

class EvaluationRequest(SQLModel):
    faculty_id: int
    subject_code: str
    block_sec_code: str
    evaluation_id: str  

class EvaluationQuestion(SQLModel):
    id: int
    question: str
    type: str
    choices: Optional[List[str]] = None
    is_required: bool
    category: Optional[str] = None
    value: Optional[str] = None


@app.post("/api/evaluation/create", response_model=EvaluationRequest)
async def create_evaluation(request: createEvaluationRequest, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    session_id, session_data = get_valid_session(authorization)
    # Check if evaluation already exists for this student, faculty, subject, and block/section
    classes_res = await session.exec(
        select(Classes).where(
            Classes.faculty_id == request.faculty_id,
            Classes.subject_code == request.subject_code,
            Classes.block_sec_code == request.block_sec_code
        )
    )
    existing_class = classes_res.first()

    if not existing_class:
        raise HTTPException(status_code=404, detail="Class not found")

    faculty = await session.get(Faculty, request.faculty_id)
    if not faculty:
        raise HTTPException(status_code=404, detail="Faculty not found")
    
    # Check which form to use based on faculty's department
    form_id_res = await session.exec(
        select(FormMap.form_id).where(FormMap.department == faculty.department)
    )
    
    form_id = form_id_res.first()

    if not form_id:
        raise HTTPException(status_code=404, detail="Form not found for the specified department")

    # Create new evaluation
    eval_id = str(uuid.uuid4())
    
    
    questions = []
    res = await session.exec(select(Question).where(Question.form_id == form_id))
    for q in res:
        questions.append(EvaluationQuestion(
            id=q.id,
            question=q.question,
            type=q.type,
            choices=q.choices.split(",") if q.choices else None,
            is_required=q.is_required,
            category=q.category
        ))
    sessions[session_id]["running_eval"] = {
        eval_id: {
                  "form_id": form_id,
                  "faculty_id": request.faculty_id,
                  "subject_code": request.subject_code,
                  "block_sec_code": request.block_sec_code,
                  }
    }
    
    procQuestions = {}
    for q in questions:
        if procQuestions.get(q.category):
            procQuestions[q.category].append(q)
        else:
            procQuestions[q.category] = [q]
    
    
    
    department_form_cache[faculty.department] = form_id
    question_cache[form_id] = procQuestions

    return EvaluationRequest(
        faculty_id=request.faculty_id,
        subject_code=request.subject_code,
        block_sec_code=request.block_sec_code,
        evaluation_id=eval_id
    )

async def get_questions_for_form(form_id: int, session: AsyncSession) -> List[EvaluationQuestion]:
    questions = []
    res = await session.exec(select(Question).where(Question.form_id == form_id))
    for q in res:
        questions.append(EvaluationQuestion(
            id=q.id,
            question=q.question,
            type=q.type,
            choices=q.choices.split(",") if q.choices else None,
            is_required=q.is_required,
            category=q.category
        ))
    return questions

@app.get("/api/evaluation/{evaluation_id}", response_model=dict[str, List[EvaluationQuestion]])
async def get_evaluation(evaluation_id: str, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    session_id, session_data = get_valid_session(authorization)
    
    evaluation = sessions.get(session_id, {}).get("running_eval", {}).get(evaluation_id)
    
    print("Evaluation ID is in pending!", evaluation_id)
    
    is_done = False
    if not evaluation:
        evaluation = (await session.exec(select(Evaluation).where(Evaluation.evaluation_id == evaluation_id))).all()
        if not evaluation:
            raise HTTPException(status_code=404, detail="Evaluation not found")
        print("Evaluation is completed and already in database, loading details...")
        is_done = True
    
    if is_done:
        if question_cache.get(evaluation[0].form_id) is not None:
            print("Questions for this form are cached, loading from cache...")
            procQuestions =  question_cache[evaluation[0].form_id]
        
        else:
            print("Questions for this form are not cached, loading from database...")
            questions = await get_questions_for_form(evaluation[0].form_id, session)
            procQuestions = {}
            for q in questions:
                if procQuestions.get(q.category):
                    procQuestions[q.category].append(q)
                else:
                    procQuestions[q.category] = [q]
            question_cache[evaluation[0].form_id] = procQuestions
        
        for category, qs in procQuestions.items():
            for q in qs:
                response_res = await session.exec(
                    select(Response).where(
                        Response.evaluation_id == evaluation_id,
                        Response.question_id == q.id
                    )
                )
                response = response_res.first()
                print(response)
                if response:
                    q.value = str(response.rating) if response.rating is not None else None
                    print(response.remarks)
                    if response.remarks:
                        q.value = response.remarks
        
        return procQuestions
    
    form_id = evaluation["form_id"]
    
    if question_cache.get(form_id) is None:
        questions = await get_questions_for_form(form_id, session)
        
        procQuestions = {}
        for q in questions:
            if procQuestions.get(q.category):
                procQuestions[q.category].append(q)
            else:
                procQuestions[q.category] = [q]

        question_cache[form_id] = procQuestions
    else:
        procQuestions = question_cache[form_id]

    return procQuestions


class StudentProfile(SQLModel):
    id: int
    student_id: str
    email: str
    name: str
    year: int   
    program: str
    block_sec_code: str
    total_evaluations: int
    done: int
    pending: int

class StudentEvaluations(SQLModel):
    id: int
    faculty_id: int
    faculty_name: str
    subject_code: str
    block_sec_code: str
    status: str
    subject_name: str
    evaluation_id: Optional[str] = None
    
    
@app.get("/api/student/{student_id}", response_model=StudentProfile)
async def read_student(student_id: int, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    session_id, session_data = get_valid_session(authorization)
    # Get student
    student = await session.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Get all evaluations for this student
    eval_result = await session.exec(
        select(Classes).where(Classes.block_sec_code == student.block_sec_code)
    )
    evaluations = eval_result.all()
    evaluated = await session.exec(
        select(Evaluation).where(Evaluation.student_id == student_id)
    )
    # Count total and pending evaluations
    
    total_evals = len(evaluations)
    total_evaluated = len(evaluated.all())
    pending_evals = total_evals - total_evaluated
    done_evals = total_evaluated
    
    return StudentProfile(
        id=student.id,
        student_id=student.student_id,
        email=student.email,
        name=student.name,
        year=student.year,
        program=student.program,
        block_sec_code=student.block_sec_code,
        total_evaluations=total_evals,
        done=done_evals,
        pending=pending_evals
    )

@app.get("/api/student/{student_id}/evaluations", response_model=List[StudentEvaluations])
async def read_student_evaluations(student_id: int, authorization: str = Header(None), session: AsyncSession = Depends(get_session)): 
    session_id, session_data = get_valid_session(authorization)
    student = await session.get(Student, student_id)
    if not student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    # Get all classes for this student's block/section
    eval_result = await session.exec(
        select(Classes).where(Classes.block_sec_code == student.block_sec_code)
    )
    student_classes = eval_result.all()
    
    # Get all evaluations already completed by this student
    ev = await session.exec(
        select(Evaluation).where(Evaluation.student_id == student_id)
    )
    completed_evaluations = ev.all()
    
    print(completed_evaluations)
    
    # Create a set of (faculty_id, subject_code) tuples for quick lookup
    completed_set = {(e.faculty_id, e.subject_code) for e in completed_evaluations}
    print("EVAL SETS:", completed_set)
    eval_list = []
    
    for class_item in student_classes:
        # Check if this evaluation is completed
        if (class_item.faculty_id, class_item.subject_code) in completed_set:
            status = "Done"
        else:
            status = "Pending"
        
        # Get faculty name
        faculty = await session.get(Faculty, class_item.faculty_id)
        
        eval_list.append(StudentEvaluations(
            id=class_item.id,
            faculty_id=class_item.faculty_id,
            faculty_name=faculty.name if faculty else "Unknown",
            subject_code=class_item.subject_code,
            subject_name=class_item.subject_name,
            block_sec_code=class_item.block_sec_code,
            status=status,
            evaluation_id=next((e.evaluation_id for e in completed_evaluations if e.faculty_id == class_item.faculty_id and e.subject_code == class_item.subject_code), None)
        ))
    
    return eval_list


class FacultyProfile(SQLModel):
    id: int
    faculty_id: str
    email: str
    name: str
    department: str
    avg_rating: Optional[float] = 0
    avg_score: Optional[float] = 0
    total_evaluations: int

@app.get("/api/faculty/{faculty_id}", response_model=FacultyProfile)
async def read_faculty(faculty_id: int, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    session_id, session_data = get_valid_session(authorization)
    faculty = await session.get(Faculty, faculty_id)
    if not faculty:
        raise HTTPException(status_code=404, detail="Faculty not found")
    
    # Calculate average score
    eval_result = await session.exec(
        select(Response).join(
        Evaluation, Response.evaluation_id == Evaluation.evaluation_id
                            ).where(Evaluation.faculty_id == faculty_id)
    )
    evaluations = eval_result.all()
    
    total_score = sum(e.rating for e in evaluations if e.rating != 0)
    total_evaluations = len(evaluations) - sum(1 for e in evaluations if e.rating == 0)  # Exclude unrated evaluations
    avg_rating = total_score / total_evaluations

    avg_score = round(((avg_rating - 1 )/ 4) * 100, 0)  # Convert to percentage

    return FacultyProfile(
        id=faculty.id,
        faculty_id=str(faculty.id),
        email=faculty.email,
        name=faculty.name,
        department=faculty.department,
        avg_rating=avg_rating,
        avg_score=avg_score,
        total_evaluations=len(evaluations)
    )

class FacultyEvaluation(SQLModel):
    id: int
    subject_name: str
    subject_code: str
    block_sec_code: str
    status: str
    total_students:  int
    total_responses: int
    
@app.get("/api/faculty/{faculty_id}/evaluations", response_model=List[FacultyEvaluation])
# @app.get("/api/faculty/{faculty_id}/evaluations")
async def read_faculty_evaluation(faculty_id: int, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    session_id, session_data = get_valid_session(authorization)
    faculty = await session.get(Faculty, faculty_id)
    if not faculty:
        raise HTTPException(status_code=404, detail="Faculty not found")
    
    sections_res = await session.exec(
        select(Classes).where(Classes.faculty_id == faculty_id)
    )
    sections = sections_res.all()
    
    def count_unique(responses_list):
        unique_evaluations = set()
        for response in responses_list:
            unique_evaluations.add(response.student_id)
        return len(unique_evaluations)
    
    evals = []
    
    for sec in sections:
        print(sec.block_sec_code)
        responses_res = await session.exec(
            select(Evaluation).join(
                Student, Evaluation.student_id == Student.id
            ).where(
                (Evaluation.faculty_id == faculty_id) &
                (Evaluation.subject_code == sec.subject_code) &
                (Student.block_sec_code == sec.block_sec_code)
            )
        )
        responses = responses_res.all()
        
        students_res = await session.exec(
            select(Student).where(
                Student.block_sec_code == sec.block_sec_code
                )
            )
        
        students = students_res.all()
        
        print(f"Responses for section {sec.block_sec_code}:", count_unique(responses))
        print(f"Total students in section {sec.block_sec_code} (from student table):", len(students))

        evals.append(FacultyEvaluation(
            id=sec.id,
            subject_name=sec.subject_name,
            subject_code=sec.subject_code,
            block_sec_code=sec.block_sec_code,
            status="Done" if count_unique(responses) == len(students) and len(students) > 0 else "Pending",
            total_students=len(students),
            total_responses=count_unique(responses)
        ))  
    return evals
    
    # responses_res = await session.exec(
    #     select(Response).join(
    #         Evaluation, Response.evaluation_id == Evaluation.evaluation_id
    #     ).join(
    #         Classes, (Classes.faculty_id == Evaluation.faculty_id) & 
    #                 (Classes.subject_code == Evaluation.subject_code)
    #     ).where(
    #         (Classes.faculty_id == faculty_id) &
    #         (Classes.block_sec_code == block_sec_code)  # Add section filter
    #     )
    # )
    # responses = responses_res.all()

    
    
    # print("Sections:", sections)
    # print("Responses:", responses)
    # print("Students:", students)

class EvaluationQuestionSummary(SQLModel):
    question: str
    type: str
    choices: Optional[List[str]] = None
    remarks: Optional[str] = None
    is_required: bool
    category: Optional[str] = None
    avg_rating: Optional[float] = 0
    avg_score: Optional[float] = 0

class EvaluationQuestionsSummary(SQLModel):
    category: str
    avg_rating: Optional[float] = 0
    avg_score: Optional[float] = 0
    questions: List[EvaluationQuestionSummary]
    

def find(key, value, objs):
    for obj in objs:
        if getattr(obj, key) == value:
            return obj
    return None

@app.get("/api/faculty/{faculty_id}/{subject_code}/evaluation/{block_sec_code}", response_model=dict[str, EvaluationQuestionsSummary])
async def read_faculty_section_evaluation(faculty_id: int, subject_code: str, block_sec_code: str, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    session_id, session_data = get_valid_session(authorization)
    faculty = await session.get(Faculty, faculty_id)
    if not faculty:
        raise HTTPException(status_code=404, detail="Faculty not found")
    
    responses_res = await session.exec(
        select(Response).join(
            Evaluation, Response.evaluation_id == Evaluation.evaluation_id
        ).join(
            Student, Evaluation.student_id == Student.id
        ).where(
            (Evaluation.faculty_id == faculty_id) &
            (Evaluation.subject_code == subject_code) &
            (Student.block_sec_code == block_sec_code)
        )
    )
    responses = responses_res.all()
    
    questions_res = await session.exec(
        select(Question).join(
            Forms, Question.form_id == Forms.id
        ).join(
            FormMap, FormMap.form_id == Forms.id
        ).where(
            FormMap.department == faculty.department
        )
    )
    questions = questions_res.all()
    
    procQuestions = {}
    questions_by_category = {}
    for q in questions:
        if q.category not in questions_by_category:
            questions_by_category[q.category] = []
        questions_by_category[q.category].append(q)
    
    for category, category_questions in questions_by_category.items():
        # Collect ALL ratings from ALL questions in this category
        all_ratings = []
        for q in category_questions:
            question_ratings = [r.rating for r in responses if r.question_id == q.id and r.rating != 0]
            all_ratings.extend(question_ratings)  # Combine all ratings together
        
        # Calculate category average across all combined ratings
        if all_ratings:
            avg_rating = sum(all_ratings) / len(all_ratings)
            avg_score = round(((avg_rating - 1) / 4) * 100, 0)
        else:
            avg_rating = 0
            avg_score = 0
        
        procQuestions[category] = EvaluationQuestionsSummary(
            category=category,
            avg_rating=avg_rating,
            avg_score=avg_score,
            questions=[
                EvaluationQuestionSummary(
                    question=q.question,
                    type=q.type,
                    choices=q.choices.split(",") if q.choices else None,
                    is_required=q.is_required,
                    category=q.category,
                    avg_rating=(sum(r.rating for r in responses if r.question_id == q.id and r.rating != 0) / len([r.rating for r in responses if r.question_id == q.id and r.rating != 0])) if any(r.rating != 0 for r in responses if r.question_id == q.id) else 0,
                    avg_score=round((((sum(r.rating for r in responses if r.question_id == q.id and r.rating != 0) / len([r.rating for r in responses if r.question_id == q.id and r.rating != 0])) - 1) / 4) * 100, 0) if any(r.rating != 0 for r in responses if r.question_id == q.id) else 0,
                    remarks="| ".join(r.remarks for r in responses if r.question_id == q.id and r.remarks) if any(r.remarks for r in responses if r.question_id == q.id) else None
                ) for q in category_questions
            ]
        )
    
    return procQuestions
    
        
    

@app.post("/login")
async def login(credentials: Credentials, session: AsyncSession = Depends(get_session)):
    """
    Login endpoint that accepts JSON with username, password, and user_type
    
    Example JSON:
    {
        "email": "student123",
        "password": "mypassword",
        "user_type": "student"
    }
    """
    if credentials.user_type == "student":
        # Search for student in database
        result = await session.exec(select(Student). where(Student.email == credentials.email))
        user = result.first()
        if not user or not bcrypt.checkpw(credentials.password.encode('utf-8'), user.password_hash.encode('utf-8')):
            raise HTTPException(status_code=401, detail="Invalid credentials")
            
        return {"id": user.id, "type": "student", "name": user.name, "message": "Login successful", "session_id": generate_session(user.email, user.student_id, user.id, user_type="student")}
    
    elif credentials.user_type == "faculty":
        # Search for faculty in database
        result = await session.exec(select(Faculty).where(Faculty.email == credentials.email))
        user = result.first()
        if not user or not bcrypt.checkpw(credentials.password.encode('utf-8'), user.password_hash.encode('utf-8')):
            raise HTTPException(status_code=401, detail="Invalid credentials")
        return {"id": user.id, "type": "faculty", "name": user.name, "message": "Login successful", "session_id": generate_session(user.email, user.id, user.id, user_type="faculty")}
    
    elif credentials.user_type == "admin":
        # Search for admin in database
        result = await session.exec(select(Admin).where(Admin.email == credentials.email))
        user = result.first()
        if not user or not bcrypt.checkpw(credentials.password.encode('utf-8'), user.password_hash.encode('utf-8')):
            raise HTTPException(status_code=401, detail="Invalid credentials")
        return {"id": user.id, "type": "admin", "name": user.name, "message": "Login successful", "session_id": generate_session(user.email, user.id, user.id, user_type="admin")}
    
    
    else:
        raise HTTPException(status_code=400, detail="Invalid user_type. Use 'student', 'faculty', or 'admin'")

class EvaluationSubmission(SQLModel):
    evaluation_id: str
    responses: dict  # {"question_id": rating, ...}

@app.post("/api/evaluation/submit")
async def submit_evaluation(submission: EvaluationSubmission, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    session_id, session_data = get_valid_session(authorization)
    
    # Create evaluation record
    session_id = authorization.split(" ")[1]
    eval_id = submission.evaluation_id
    ev = Evaluation(
        evaluation_id=eval_id,
        student_id=sessions[session_id]["id"],
        faculty_id=sessions[session_id]["running_eval"][eval_id]["faculty_id"],
        subject_code=sessions[session_id]["running_eval"][eval_id]["subject_code"],
        block_sec_code=sessions[session_id]["running_eval"][eval_id]["block_sec_code"],
        form_id=sessions[session_id]["running_eval"][eval_id]["form_id"]
    )
    session.add(ev)
    await session.commit()
    
    # Save responses
    for question_key, rating in submission.responses.items():
        try:
            rating = int(rating)
        except:
            pass
        response_record = Response(
            evaluation_id=submission.evaluation_id,
            question_id=int(question_key.split("q")[1]) if "q" in question_key else int(question_key.split("-")[1]),  
            rating=rating if type(rating) == int else 0,
            remarks=rating if "comment" in question_key else None
        )
        session.add(response_record)
    
    await session.commit()
    
    del sessions[session_id]["running_eval"][eval_id]
    return {"message": "Evaluation submitted successfully", "evaluation_id": submission.evaluation_id}

@app.get("/api/admin/{admin_id}", response_model=Admin)
async def read_admin(admin_id: int, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    session_id, session_data = get_valid_session(authorization)
    admin = await session.get(Admin, admin_id)
    if not admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    return admin

class AdminDepartmentEvaluationSummary(SQLModel):
    department_name: str
    completed: int
    pending: int
    total_students: int

class DSdata(SQLModel):
    label: str
    data: List[typing.Union[int, float]] 
    backgroundColor: str
    

class Dataset(SQLModel):
    label: str
    data: List[dict[str, int]]

class ChartDataset(SQLModel):
    labels: List[str]
    datasets: List[DSdata]

@app.get("/api/admin/evaluations/summary", response_model=ChartDataset)
async def read_admin_evaluations(authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    session_id, session_data = get_valid_session(authorization)
    
    # Get all unique departments
    departments_res = await session.exec(select(Faculty.department).distinct())
    departments = departments_res.all()
    
    labels = []
    completed_data = []
    pending_data = []
    
    for dept in departments:
        labels.append(dept)
        
        # Get all faculty in this department
        faculty_res = await session.exec(select(Faculty.id).where(Faculty.department == dept))
        faculty_ids = [f for f in faculty_res.all()]
        
        if not faculty_ids:
            completed_data.append(0)
            pending_data.append(0)
            continue
        
        # Count completed evaluations for this department
        completed_res = await session.exec(
            select(Evaluation).where(Evaluation.faculty_id.in_(faculty_ids))
        )
        completed = completed_res.all()
        completed_count = len(set( (e.subject_code, e.faculty_id) for e in completed))  # Count unique evaluations
        completed_data.append(completed_count)
        
        # Count total evaluations needed for this department
        total_needed = 0
        for fac_id in faculty_ids:
            classes_res = await session.exec(
                select(Classes).where(Classes.faculty_id == fac_id)
            )
            classes = classes_res.all()
            for cls in classes:
                students_res = await session.exec(
                    select(Student).where(Student.block_sec_code == cls.block_sec_code)
                )
                total_needed += len(students_res.all())
        
        pending_count = total_needed - completed_count
        pending_data.append(max(0, pending_count))
    
    return ChartDataset(
        labels=labels,
        datasets=[
            DSdata(label="Completed", data=completed_data, backgroundColor="#2FCF35"),
            DSdata(label="Pending", data=pending_data, backgroundColor="#E94560")
        ]
    )

@app.post("/api/admin/create", response_model=Admin)
async def create_admin(admin: Admin, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    session_id, session_data = get_valid_session(authorization)
    # Hash the password before storing
    admin.password_hash = hash_password(admin.password_hash)    
    session.add(admin)
    await session.commit()
    await session.refresh(admin)
    return admin

@app.put("/api/admin/update/{admin_id}", response_model=Admin)
async def update_admin(admin_id: int, admin: Admin, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    session_id, session_data = get_valid_session(authorization)
    
    db_admin = await session.get(Admin, admin_id)
    if not db_admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    admin_data = admin.dict(exclude_unset=True)
    for key, value in admin_data.items():
        if key == "password_hash" and value:
            # Hash the password if it's being updated
            setattr(db_admin, key, hash_password(value))
        else:
            setattr(db_admin, key, value)
    session.add(db_admin)
    await session.commit()
    await session.refresh(db_admin)
    return db_admin

@app.delete("/api/admin/delete/{admin_id}")
async def delete_admin(admin_id: int, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    session_id, session_data = get_valid_session(authorization)
    db_admin = await session.get(Admin, admin_id)
    if not db_admin:
        raise HTTPException(status_code=404, detail="Admin not found")
    await session.delete(db_admin)
    await session.commit()
    return {"message": "Admin deleted successfully"}

@app.get("/api/forms/{form_id}/questions", response_model=List[Question])
async def read_form_questions(form_id: int, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    """Get all questions for a specific form"""
    session_id, session_data = get_valid_session(authorization)
    result = await session.exec(select(Question).where(Question.form_id == form_id))
    questions = result.all()
    if not questions:
        raise HTTPException(status_code=404, detail="No questions found for this form")
    return questions

@app.get("/api/students")
async def get_all_students(authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    """Get all students - for admin database browsing (requires authentication)"""
    session_id, session_data = get_valid_session(authorization)
    
    # Check if user is admin
    if session_data["user_type"] != "admin":
        raise HTTPException(status_code=403, detail="Only admins can browse database")
    
    result = await session.exec(select(Student))
    students = result.all()
    return remove_sensitive_fields(students)

@app.get("/api/faculty")
async def get_all_faculty(authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    """Get all faculty - for admin database browsing (requires authentication)"""
    session_id, session_data = get_valid_session(authorization)
    
    # Check if user is admin
    if session_data["user_type"] != "admin":
        raise HTTPException(status_code=403, detail="Only admins can browse database")

    
    result = await session.exec(select(Faculty))
    faculty = result.all()
    return remove_sensitive_fields(faculty)

@app.delete("/api/students/{student_id}")
async def delete_student(student_id: int, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    """Delete a student - requires admin authentication"""
    session_id, session_data = get_valid_session(authorization)
    
    # Check if user is admin
    if session_data["user_type"] != "admin":
        raise HTTPException(status_code=403, detail="Only admins can delete records")
    
    db_student = await session.get(Student, student_id)
    if not db_student:
        raise HTTPException(status_code=404, detail="Student not found")
    
    await session.delete(db_student)
    await session.commit()
    return {"message": "Student deleted successfully"}

@app.delete("/api/faculty/{faculty_id}")
async def delete_faculty(faculty_id: int, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    """Delete a faculty member - requires admin authentication"""
    session_id, session_data = get_valid_session(authorization)
    
    # Check if user is admin
    if session_data["user_type"] != "admin":
        raise HTTPException(status_code=403, detail="Only admins can delete records")
    
    db_faculty = await session.get(Faculty, faculty_id)
    if not db_faculty:
        raise HTTPException(status_code=404, detail="Faculty not found")
    
    await session.delete(db_faculty)
    await session.commit()
    return {"message": "Faculty deleted successfully"}

# ====================== UNIVERSAL DATABASE ENDPOINTS ======================

TABLE_MAP = {
    "students": Student,
    "faculty": Faculty,
    "forms": Forms,
    "questions": Question,
    "classes": Classes,
    "formmaps": FormMap,
    "responses": Response,
    "evaluations": Evaluation,
    "admins": Admin,
}

@app.get("/api/database/tables")
async def get_database_tables(authorization: str = Header(None)):
    """Get list of all available tables - admin only"""
    session_id, session_data = get_valid_session(authorization)
    
    if session_data["user_type"] != "admin":
        raise HTTPException(status_code=403, detail="Only admins can access database")
    
    return {"tables": list(TABLE_MAP.keys())}

@app.get("/api/database/{table_name}")
async def get_table_records(table_name: str, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    """Get all records from a specific table - admin only"""
    session_id, session_data = get_valid_session(authorization)
    
    if session_data["user_type"] != "admin":
        raise HTTPException(status_code=403, detail="Only admins can access database")
    
    if table_name not in TABLE_MAP:
        raise HTTPException(status_code=400, detail=f"Unknown table: {table_name}")
    
    model = TABLE_MAP[table_name]
    result = await session.exec(select(model))
    records = result.all()
    return remove_sensitive_fields(records)

@app.post("/api/database/{table_name}")
async def create_record(table_name: str, data: dict, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    """Create a new record in a table - admin only"""
    session_id, session_data = get_valid_session(authorization)
    
    if session_data["user_type"] != "admin":
        raise HTTPException(status_code=403, detail="Only admins can modify database")
    
    if table_name not in TABLE_MAP:
        raise HTTPException(status_code=400, detail=f"Unknown table: {table_name}")
    
    model = TABLE_MAP[table_name]
    try:
        # Hash password fields if present
        if "password" in data and data["password"]:
            data["password_hash"] = bcrypt.hashpw(data["password"].encode(), bcrypt.gensalt()).decode()
            data.pop("password", None)
        
        # Remove id field if it's None (let database auto-generate)
        if "id" in data and data["id"] is None:
            data.pop("id")
        
        db_record = model(**data)
        session.add(db_record)
        await session.commit()
        await session.refresh(db_record)
        return remove_sensitive_fields(db_record)
    except Exception as e:
        await session.rollback()
        raise HTTPException(status_code=400, detail=f"Failed to create record: {str(e)}")

@app.put("/api/database/{table_name}/{record_id}")
async def update_record(table_name: str, record_id: int, data: dict, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    """Update a record in a table - admin only"""
    session_id, session_data = get_valid_session(authorization)
    
    if session_data["user_type"] != "admin":
        raise HTTPException(status_code=403, detail="Only admins can modify database")
    
    if table_name not in TABLE_MAP:
        raise HTTPException(status_code=400, detail=f"Unknown table: {table_name}")
    
    model = TABLE_MAP[table_name]
    try:
        db_record = await session.get(model, record_id)
        if not db_record:
            raise HTTPException(status_code=404, detail="Record not found")
        
        # Hash password if present
        if "password" in data and data["password"]:
            data["password_hash"] = bcrypt.hashpw(data["password"].encode(), bcrypt.gensalt()).decode()
            data.pop("password", None)
        
        for key, value in data.items():
            if key != "id":
                setattr(db_record, key, value)
        
        session.add(db_record)
        await session.commit()
        await session.refresh(db_record)
        return remove_sensitive_fields(db_record)
    except HTTPException:
        raise
    except Exception as e:
        await session.rollback()
        raise HTTPException(status_code=400, detail=f"Failed to update record: {str(e)}")

@app.delete("/api/database/{table_name}/{record_id}")
async def delete_record(table_name: str, record_id: int, authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    """Delete a record from a table - admin only"""
    session_id, session_data = get_valid_session(authorization)
    
    if session_data["user_type"] != "admin":
        raise HTTPException(status_code=403, detail="Only admins can modify database")
    
    if table_name not in TABLE_MAP:
        raise HTTPException(status_code=400, detail=f"Unknown table: {table_name}")
    
    model = TABLE_MAP[table_name]
    try:
        db_record = await session.get(model, record_id)
        if not db_record:
            raise HTTPException(status_code=404, detail="Record not found")
        
        await session.delete(db_record)
        await session.commit()
        return {"message": f"Record deleted successfully from {table_name}"}
    except HTTPException:
        raise
    except Exception as e:
        await session.rollback()
        raise HTTPException(status_code=400, detail=f"Failed to delete record: {str(e)}")

@app.get("/api/students/count")
async def count_students(authorization: str = Header(None), session: AsyncSession = Depends(get_session)):
    """Get total number of students - admin only"""
    session_id, session_data = get_valid_session(authorization)
    
    if session_data["user_type"] != "admin":
        raise HTTPException(status_code=403, detail="Only admins can access database")
    
    result = await session.exec(select(Student))
    students = result.all()
    return {"total_students": len(students)}