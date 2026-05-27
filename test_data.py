"""
Test data script to populate the database with sample data for testing
Directly accesses the SQLite database and creates sample data for testing evaluations
"""

import asyncio
import random
import uuid
from sqlalchemy.ext.asyncio import create_async_engine, AsyncSession
from sqlalchemy.orm import sessionmaker
from sqlmodel import SQLModel, select
import sys

# Import models from main.py
from main import (
    Student, Faculty, Admin, Forms, Question, Evaluation, Response, Classes,
    hash_password, FormMap
)

# Database setup
DATABASE_URL = "sqlite+aiosqlite:///data.db"
engine = create_async_engine(DATABASE_URL, connect_args={"check_same_thread": False})
async_session = sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)

# Sample students data
STUDENTS = [
    {
        "student_id": "2024-103091",
        "email": "jsac@rtu.edu.ph",
        "name": "Justin Brenan Sacdalan",
        "year": 2,
        "program": "Computer Engineering",
        "block_sec_code": "CEIT-03-401A",
        "password": "jsac"   
    },
    {
        "student_id": "2024-103092",
        "email": "",
        "name": "John Doe",
        "year": 2,
        "program": "Computer Engineering",
        "block_sec_code": "CEIT-03-401A",
        "password": "password123"
    },
    {
        "student_id": "2024-103093",
        "email": "jane.smith@example.com",
        "name": "Jane Smith",
        "year": 3,
        "program": "Information Technology",
        "block_sec_code": "CEIT-03-402A",
        "password": "password123"
    },
    {
        "student_id": "2024-103094",
        "email": "bob.wilson@example.com",
        "name": "Bob Wilson",
        "year": 4,
        "program": "Computer Science",
        "block_sec_code": "CEIT-03-401B",
        "password": "password123"
    },
    {
        "student_id": "2024-103095",
        "email": "alice.johnson@example.com",
        "name": "Alice Johnson",
        "year": 1,
        "program": "Information Technology",
        "block_sec_code": "CEIT-03-402B",
        "password": "password123"
    },
    {
        "student_id": "2024-103096",
        "email": "charlie.brown@example.com",
        "name": "Charlie Brown",
        "year": 2,
        "program": "Computer Science",
        "block_sec_code": "CEIT-03-401C",
        "password": "password123"
    },
]

# Sample faculty data
FACULTY = [
    {
        "email": "dr.luna@example.com",
        "name": "Dr. Jenelyn Luna",
        "department": "Computer Engineering",
        "position": "Associate Professor",
        "password": "password123"
    },
    {
        "email": "engr.zaplan@example.com",
        "name": "Engr. Christopher Lee Zaplan",
        "department": "Computer Engineering",
        "position": "Professor",
        "password": "password123"
    },
    {
        "email": "dr.santos@example.com",
        "name": "Dr. Maria Santos",
        "department": "Information Technology",
        "position": "Assistant Professor",
        "password": "password123"
    },
    {
        "email": "engr.garcia@example.com",
        "name": "Engr. Juan Garcia",
        "department": "Computer Engineering",
        "position": "Lecturer",
        "password": "password123"
    },
]

# Sample admin data
ADMINS = [
    {
        "email": "admin@example.com",
        "name": "System Administrator",
        "password": "admin123"
    },
]

# Sample form and questions
FORM_DATA = {
    "title": "Faculty Evaluation Form",
    "questions": [
        {
            "question": "Overall, how would you rate the faculty member's teaching effectiveness?",
            "type": "rating",
            "choices": "1,2,3,4,5",
            "is_required": True,
            "category": "Teaching"
        },
        {
            "question": "How well did the faculty member organize the course material?",
            "type": "rating",
            "choices": "1,2,3,4,5",
            "is_required": True,
            "category": "Organization"
        },
        {
            "question": "Was the faculty member accessible for student questions and concerns?",
            "type": "rating",
            "choices": "1,2,3,4,5",
            "is_required": True,
            "category": "Accessibility"
        },
        {
            "question": "How engaging was the course material presented?",
            "type": "rating",
            "choices": "1,2,3,4,5",
            "is_required": True,
            "category": "Engagement"
        },
        {
            "question": "Please provide any additional comments or suggestions:",
            "type": "text",
            "choices": None,
            "is_required": False,
            "category": "Comments"
        },
    ]
}


async def create_students_in_db(session):
    """Create sample students in database"""
    print("Creating students...")
    created_students = []
    
    for student_data in STUDENTS:
        try:
            student = Student(
                student_id=student_data["student_id"],
                email=student_data["email"],
                name=student_data["name"],
                year=student_data["year"],
                program=student_data["program"],
                block_sec_code=student_data["block_sec_code"],
                password_hash=hash_password(student_data["password"])
            )
            session.add(student)
            await session.flush()
            created_students.append(student)
            print(f"✓ Created student: {student.name} ({student.email})")
        except Exception as e:
            print(f"✗ Error creating student {student_data['name']}: {e}")
    
    return created_students


async def create_faculty_in_db(session):
    """Create sample faculty in database"""
    print("\nCreating faculty...")
    created_faculty = []
    
    for faculty_data in FACULTY:
        try:
            faculty = Faculty(
                email=faculty_data["email"],
                name=faculty_data["name"],
                department=faculty_data["department"],
                position=faculty_data["position"],
                password_hash=hash_password(faculty_data["password"])
            )
            session.add(faculty)
            await session.flush()
            created_faculty.append(faculty)
            print(f"✓ Created faculty: {faculty.name} ({faculty.email})")
        except Exception as e:
            print(f"✗ Error creating faculty {faculty_data['name']}: {e}")
    
    return created_faculty


async def create_classes_in_db(session, faculty):
    """Create sample classes linked to faculty"""
    print("\nCreating classes...")
    
    classes_data = [
        {"subject_code": "CS101", "subject_name": "Introduction to Computer Science", "block_sec_code": "CEIT-03-401A", "faculty_idx": 0},
        {"subject_code": "CS102", "subject_name": "Numerical Methods", "block_sec_code": "CEIT-03-401A", "faculty_idx": 0},
        {"subject_code": "CS103", "subject_name": "Assembly Language", "block_sec_code": "CEIT-03-401A", "faculty_idx": 0},
        {"subject_code": "GE101", "subject_name": "General Education", "block_sec_code": "CEIT-03-401A", "faculty_idx": 0},
        {"subject_code": "CS102", "subject_name": "Numerical Methods", "block_sec_code": "CEIT-03-402A", "faculty_idx": 1},
        {"subject_code": "IT201", "subject_name": "Database Management", "block_sec_code": "CEIT-03-401B", "faculty_idx": 2},
        {"subject_code": "IT202", "subject_name": "Web Development", "block_sec_code": "CEIT-03-402B", "faculty_idx": 2},
        
    ]
    
    try:
        for class_data in classes_data:
            class_obj = Classes(
                faculty_id=faculty[class_data["faculty_idx"]].id,
                subject_code=class_data["subject_code"],
                block_sec_code=class_data["block_sec_code"],
                subject_name=class_data["subject_name"]
            )
            session.add(class_obj)
            await session.flush()
            print(f"✓ Created class: {class_data['subject_code']} ({class_data['block_sec_code']})")
    except Exception as e:
        print(f"✗ Error creating classes: {e}")


async def create_admins_in_db(session):
    """Create sample admins in database"""
    print("\nCreating admins...")
    
    for admin_data in ADMINS:
        try:
            admin = Admin(
                email=admin_data["email"],
                name=admin_data["name"],
                password_hash=hash_password(admin_data["password"])
            )
            session.add(admin)
            await session.flush()
            print(f"✓ Created admin: {admin.name} ({admin.email})")
        except Exception as e:
            print(f"✗ Error creating admin {admin_data['name']}: {e}")


async def create_form_and_questions(session):
    """Create evaluation form and questions"""
    print("\nCreating evaluation form...")
    
    try:
        # Create form
        form = Forms(title=FORM_DATA["title"])
        session.add(form)
        await session.flush()
        print(f"✓ Created form: {form.title}")
        
        # Create questions
        for question_data in FORM_DATA["questions"]:
            question = Question(
                form_id=form.id,
                question=question_data["question"],
                type=question_data["type"],
                choices=question_data["choices"],
                is_required=question_data["is_required"],
                category=question_data["category"]
            )
            session.add(question)
            await session.flush()
            print(f"  ✓ Added question: {question_data['question'][:50]}...")
        
        return form
    except Exception as e:
        print(f"✗ Error creating form: {e}")
        return None


async def create_evaluations(session, students, faculty, form):
    """Link faculty to students by creating evaluations"""
    print("\nCreating evaluations (linking students to faculty)...")
    
    if not form:
        print("✗ Cannot create evaluations without a form")
        return
    
    try:
        evaluation_count = 0
        classes = ["CS101", "CS102", "CS103", "GE101", "IT201", "IT202"]  # Sample subject codes for evaluations
        # Create evaluations for each student to evaluate each faculty
        for student in students:
            if student.id == 1:
                continue  # Skip the first student to test edge case of no evaluations
            for faculty_member in faculty[:2]:  # Each student evaluates 2 faculty
                evaluation = Evaluation(
                    evaluation_id=str(uuid.uuid4()),  # Generate unique evaluation ID
                    student_id=student.id,
                    faculty_id=faculty_member.id,
                    form_id=form.id,
                    subject_code=random.choice(classes)  # Assuming all evaluations are for CS101 for simplicity
                )
                session.add(evaluation)
                await session.flush()
                evaluation_count += 1
                print(f"✓ {student.name} can now evaluate {faculty_member.name}")
        
        print(f"\n✓ Created {evaluation_count} total evaluation records")
        return evaluation_count
    except Exception as e:
        print(f"✗ Error creating evaluations: {e}")


async def populate_database():
    """Main function to populate the database"""
    print("=" * 70)
    print("Starting Database Population with Test Data")
    print("=" * 70)
    
    try:
        async with engine.begin() as conn:
            await conn.run_sync(SQLModel.metadata.create_all)
        
        async with async_session() as session:
            # Create all test data
            students = await create_students_in_db(session)
            faculty = await create_faculty_in_db(session)
            await create_classes_in_db(session, faculty)
            await create_admins_in_db(session)
            form = await create_form_and_questions(session)
            # await create_evaluations(session, students, faculty, form)
            
            # Commit all changes
            await session.commit()
        
        print("\n" + "=" * 70)
        print("✓ Database population completed successfully!")
        print("=" * 70)
        print("\nYou can now:")
        print("  • Login as a student to view faculty evaluations")
        print("  • Start evaluating faculty members")
        print("  • Test the evaluation form submission")
        
    except Exception as e:
        print(f"\n✗ Error during database population: {e}")
        import traceback
        traceback.print_exc()

async def set_forms():
    try:
        async with async_session() as session:
            # Create all test data
            session.add(FormMap(form_id=1, department="Computer Engineering" ))
            
            await session.commit()
            print("✓ FormMap entry created successfully!")
    except Exception as e:
        print(f"✗ Error setting forms: {e}")

async def add_question():
    try:
        async with async_session() as session:
            # Create all test data
            session.add(Question(form_id=1, question="Comments", type="text", choices=None, is_required=False, category="Comments"))
            
            await session.commit()
            print("✓ Question entry created successfully!")
    except Exception as e:
        print(f"✗ Error adding question: {e}")

if __name__ == "__main__":
    print("\n⚠️  This script will populate the database with test data.")
    print("    Make sure data.db is not in use by a running server.\n")
    
    try:
        
        asyncio.run(populate_database())
        # asyncio.run(add_question())
        asyncio.run(set_forms())
    except KeyboardInterrupt:
        print("\n\nDatabase population cancelled by user.")
        sys.exit(0)
