#!/usr/bin/env python3
import asyncio
import os
import sys
from pathlib import Path

sys.path.append(str(Path(__file__).parent.parent / 'backend'))

from motor.motor_asyncio import AsyncIOMotorClient
from passlib.context import CryptContext
from datetime import datetime
import uuid

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

MONGO_URL = "mongodb://localhost:27017"
DB_NAME = "medprep_database"

async def seed_database():
    client = AsyncIOMotorClient(MONGO_URL)
    db = client[DB_NAME]
    
    print("🌱 Seeding database...")
    
    # Create admin user
    admin_email = "admin@medprep.com"
    existing_admin = await db.users.find_one({"email": admin_email})
    
    if not existing_admin:
        admin_user = {
            "id": str(uuid.uuid4()),
            "email": admin_email,
            "password": pwd_context.hash("admin123"),
            "full_name": "Admin User",
            "role": "admin",
            "has_paid": True,
            "created_at": datetime.utcnow().isoformat()
        }
        await db.users.insert_one(admin_user)
        print(f"✅ Admin user created: {admin_email} / admin123")
    else:
        print(f"ℹ️  Admin user already exists: {admin_email}")
    
    # Create demo user
    demo_email = "demo@example.com"
    existing_demo = await db.users.find_one({"email": demo_email})
    
    if not existing_demo:
        demo_user = {
            "id": str(uuid.uuid4()),
            "email": demo_email,
            "password": pwd_context.hash("demo123"),
            "full_name": "Demo User",
            "role": "user",
            "has_paid": False,
            "created_at": datetime.utcnow().isoformat()
        }
        await db.users.insert_one(demo_user)
        print(f"✅ Demo user created: {demo_email} / demo123")
    else:
        print(f"ℹ️  Demo user already exists: {demo_email}")
    
    # Create sample tests
    test_count = await db.tests.count_documents({})
    if test_count == 0:
        tests = [
            {
                "id": str(uuid.uuid4()),
                "title": "OET Listening Practice Test 1",
                "type": "listening",
                "description": "Medical consultation scenarios to test your listening comprehension",
                "duration_minutes": 30,
                "questions": [
                    {
                        "question": "What is the patient's main complaint?",
                        "type": "multiple_choice",
                        "options": ["Headache", "Back pain", "Fever", "Cough"],
                        "correct_answer": "Back pain"
                    },
                    {
                        "question": "How long has the patient been experiencing symptoms?",
                        "type": "multiple_choice",
                        "options": ["1 day", "3 days", "1 week", "2 weeks"],
                        "correct_answer": "1 week"
                    },
                    {
                        "question": "What medication does the doctor prescribe?",
                        "type": "short_answer",
                        "correct_answer": "Ibuprofen"
                    }
                ],
                "audio_url": "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3",
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "OET Reading Practice Test 1",
                "type": "reading",
                "description": "Medical texts and case studies to assess reading comprehension",
                "duration_minutes": 45,
                "questions": [
                    {
                        "question": "According to the passage, what is the primary cause of the condition?",
                        "type": "multiple_choice",
                        "options": ["Genetic factors", "Environmental factors", "Lifestyle choices", "Unknown causes"],
                        "correct_answer": "Genetic factors"
                    },
                    {
                        "question": "What treatment is recommended in the text?",
                        "type": "multiple_choice",
                        "options": ["Surgery", "Medication", "Physical therapy", "All of the above"],
                        "correct_answer": "All of the above"
                    }
                ],
                "passage": "Cardiovascular disease remains one of the leading causes of mortality worldwide. Recent studies have shown that genetic predisposition plays a significant role in the development of heart conditions. However, environmental factors and lifestyle choices, such as diet and exercise, also contribute substantially to cardiovascular health. Treatment options vary depending on the severity of the condition and may include medication, surgical intervention, or lifestyle modifications. Early detection and prevention through regular health screenings are crucial in managing cardiovascular disease effectively.",
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "OET Writing Practice Test 1",
                "type": "writing",
                "description": "Write a professional referral letter based on case notes",
                "duration_minutes": 45,
                "questions": [
                    {
                        "question": "Write a referral letter to Dr. Smith at City Hospital regarding Mrs. Johnson (65 years, diabetic, requiring specialist consultation for kidney function). Include patient history, current medications, and reason for referral.",
                        "type": "essay"
                    }
                ],
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "OET Speaking Practice Test 1",
                "type": "speaking",
                "description": "Role-play scenario: Explain a diagnosis to a patient",
                "duration_minutes": 20,
                "questions": [
                    {
                        "question": "Role-play: You are a healthcare professional. Explain to your patient (a 45-year-old male) that he has been diagnosed with Type 2 Diabetes. Discuss the condition, lifestyle changes needed, and answer any questions he may have.",
                        "type": "essay"
                    }
                ],
                "created_at": datetime.utcnow().isoformat()
            }
        ]
        await db.tests.insert_many(tests)
        print(f"✅ Created {len(tests)} sample tests")
    else:
        print(f"ℹ️  Tests already exist ({test_count} tests)")
    
    # Create sample jobs
    job_count = await db.jobs.count_documents({})
    if job_count == 0:
        jobs = [
            {
                "id": str(uuid.uuid4()),
                "title": "Registered Nurse - ICU",
                "hospital": "Royal London Hospital",
                "location": "London, UK",
                "salary": "£32,000 - £39,000 per annum",
                "description": "We are seeking an experienced Registered Nurse to join our Intensive Care Unit. The successful candidate will provide high-quality patient care in a fast-paced environment.",
                "requirements": [
                    "Valid NMC registration",
                    "Minimum 2 years ICU experience",
                    "OET Grade B or IELTS 7.0",
                    "Excellent communication skills"
                ],
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Physiotherapist",
                "hospital": "Manchester General Hospital",
                "location": "Manchester, UK",
                "salary": "£28,000 - £35,000 per annum",
                "description": "Join our dedicated physiotherapy team to help patients recover from injuries and improve mobility. Work with a diverse patient population.",
                "requirements": [
                    "HCPC registration",
                    "Degree in Physiotherapy",
                    "OET or IELTS certification",
                    "Strong interpersonal skills"
                ],
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "General Practitioner",
                "hospital": "Edinburgh Medical Centre",
                "location": "Edinburgh, Scotland",
                "salary": "£60,000 - £90,000 per annum",
                "description": "Opportunity for an experienced GP to join a well-established practice. Provide primary care services to a diverse patient base.",
                "requirements": [
                    "GMC registration with license to practice",
                    "MRCGP or equivalent",
                    "OET Grade B in all modules",
                    "Minimum 3 years post-qualification experience"
                ],
                "created_at": datetime.utcnow().isoformat()
            },
            {
                "id": str(uuid.uuid4()),
                "title": "Radiographer",
                "hospital": "Birmingham City Hospital",
                "location": "Birmingham, UK",
                "salary": "£30,000 - £37,000 per annum",
                "description": "We are looking for a skilled Radiographer to perform diagnostic imaging procedures and ensure patient safety.",
                "requirements": [
                    "HCPC registration",
                    "BSc in Radiography",
                    "Proficiency in X-ray, CT, and MRI",
                    "OET certification"
                ],
                "created_at": datetime.utcnow().isoformat()
            }
        ]
        await db.jobs.insert_many(jobs)
        print(f"✅ Created {len(jobs)} sample jobs")
    else:
        print(f"ℹ️  Jobs already exist ({job_count} jobs)")
    
    client.close()
    print("✅ Database seeding completed!")
    print("\n📝 Login credentials:")
    print("   Admin: admin@medprep.com / admin123")
    print("   Demo User: demo@example.com / demo123")

if __name__ == "__main__":
    asyncio.run(seed_database())
