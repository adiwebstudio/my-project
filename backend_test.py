import requests
import sys
from datetime import datetime
import json

class OETLearningPlatformTester:
    def __init__(self, base_url="https://oet-jobs-register.preview.emergentagent.com"):
        self.base_url = base_url
        self.demo_token = None
        self.admin_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_id = None
        self.job_id = None

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None, use_admin=False):
        """Run a single API test"""
        url = f"{self.base_url}/api{endpoint}"
        req_headers = {'Content-Type': 'application/json'}
        
        if headers:
            req_headers.update(headers)
        
        # Use appropriate token
        if use_admin and self.admin_token:
            req_headers['Authorization'] = f'Bearer {self.admin_token}'
        elif not use_admin and self.demo_token:
            req_headers['Authorization'] = f'Bearer {self.demo_token}'

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=req_headers, timeout=30)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=req_headers, timeout=30)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=req_headers, timeout=30)
            elif method == 'DELETE':
                response = requests.delete(url, headers=req_headers, timeout=30)

            success = response.status_code == expected_status
            if success:
                self.tests_passed += 1
                print(f"✅ Passed - Status: {response.status_code}")
                try:
                    return True, response.json() if response.text else {}
                except:
                    return True, {}
            else:
                print(f"❌ Failed - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")
                return False, {}

        except Exception as e:
            print(f"❌ Failed - Error: {str(e)}")
            return False, {}

    def test_auth_flow(self):
        """Test authentication endpoints"""
        print("\n=== TESTING AUTHENTICATION ===")
        
        # Test login with demo credentials
        success, response = self.run_test(
            "Demo User Login",
            "POST",
            "/auth/login",
            200,
            data={"email": "demo@example.com", "password": "demo123"}
        )
        if success and 'token' in response:
            self.demo_token = response['token']
            print(f"   Demo token obtained: {self.demo_token[:20]}...")
        
        # Test login with admin credentials
        success, response = self.run_test(
            "Admin User Login", 
            "POST",
            "/auth/login",
            200,
            data={"email": "admin@medprep.com", "password": "admin123"}
        )
        if success and 'token' in response:
            self.admin_token = response['token']
            print(f"   Admin token obtained: {self.admin_token[:20]}...")

        # Test get current user for demo
        self.run_test(
            "Get Demo User Info",
            "GET", 
            "/auth/me",
            200
        )

        # Test user registration
        timestamp = datetime.now().strftime('%H%M%S')
        self.run_test(
            "User Registration",
            "POST",
            "/auth/register",
            200,
            data={
                "email": f"test_user_{timestamp}@example.com",
                "password": "TestPass123!",
                "full_name": f"Test User {timestamp}"
            }
        )

        return self.demo_token and self.admin_token

    def test_tests_endpoints(self):
        """Test OET test modules endpoints"""
        print("\n=== TESTING OET TEST MODULES ===")
        
        # Get all tests (demo user)
        success, response = self.run_test(
            "Get All Tests (Demo)",
            "GET",
            "/tests", 
            200
        )
        if success and response:
            tests = response
            if tests:
                self.test_id = tests[0]['id']
                print(f"   Found {len(tests)} tests. Using test ID: {self.test_id}")
            else:
                print("   No tests found in database")

        # Get specific test
        if self.test_id:
            self.run_test(
                "Get Specific Test",
                "GET",
                f"/tests/{self.test_id}",
                200
            )

            # Submit test answers
            success, response = self.run_test(
                "Submit Test",
                "POST",
                f"/tests/{self.test_id}/submit",
                200,
                data={
                    "test_id": self.test_id,
                    "answers": [
                        {"question_index": 0, "answer": "Test Answer 1"},
                        {"question_index": 1, "answer": "Test Answer 2"}
                    ]
                }
            )

        # Get user progress 
        self.run_test(
            "Get User Progress",
            "GET",
            "/progress",
            200
        )

    def test_jobs_endpoints(self):
        """Test jobs board endpoints"""
        print("\n=== TESTING JOBS BOARD ===")
        
        # Get all jobs (public endpoint)
        success, response = self.run_test(
            "Get All Jobs",
            "GET",
            "/jobs",
            200
        )
        if success and response:
            jobs = response
            if jobs:
                self.job_id = jobs[0]['id']
                print(f"   Found {len(jobs)} jobs. Using job ID: {self.job_id}")
            else:
                print("   No jobs found in database")

    def test_admin_endpoints(self):
        """Test admin dashboard endpoints"""
        print("\n=== TESTING ADMIN DASHBOARD ===")
        
        # Get all users (admin only)
        self.run_test(
            "Get All Users (Admin)",
            "GET",
            "/admin/users",
            200,
            use_admin=True
        )

        # Get all progress (admin only)
        self.run_test(
            "Get All Progress (Admin)", 
            "GET",
            "/admin/progress",
            200,
            use_admin=True
        )

        # Create test (admin only)
        test_data = {
            "title": "Test Listening Module",
            "type": "listening",
            "description": "Sample listening test for OET preparation",
            "duration_minutes": 30,
            "questions": [
                {
                    "question": "What is the patient's main concern?",
                    "type": "multiple_choice",
                    "options": ["Pain", "Fever", "Nausea", "Headache"],
                    "correct_answer": "Pain"
                }
            ],
            "audio_url": "https://example.com/audio.mp3"
        }
        
        success, response = self.run_test(
            "Create Test (Admin)",
            "POST",
            "/admin/tests",
            200,
            data=test_data,
            use_admin=True
        )
        
        created_test_id = None
        if success and 'id' in response:
            created_test_id = response['id']
            print(f"   Created test ID: {created_test_id}")

        # Update test (admin only)
        if created_test_id:
            updated_data = test_data.copy()
            updated_data["title"] = "Updated Test Listening Module"
            
            self.run_test(
                "Update Test (Admin)",
                "PUT",
                f"/admin/tests/{created_test_id}",
                200,
                data=updated_data,
                use_admin=True
            )

        # Create job (admin only)
        job_data = {
            "title": "Registered Nurse",
            "hospital": "Test Hospital NHS Trust",
            "location": "London, UK",
            "salary": "£30,000 - £40,000",
            "description": "We are looking for a qualified registered nurse to join our team.",
            "requirements": [
                "NMC registration",
                "OET Grade B minimum",
                "UK work authorization"
            ]
        }

        success, response = self.run_test(
            "Create Job (Admin)",
            "POST", 
            "/admin/jobs",
            200,
            data=job_data,
            use_admin=True
        )
        
        created_job_id = None
        if success and 'id' in response:
            created_job_id = response['id']
            print(f"   Created job ID: {created_job_id}")

        # Update job (admin only)  
        if created_job_id:
            updated_job_data = job_data.copy()
            updated_job_data["title"] = "Senior Registered Nurse"
            
            self.run_test(
                "Update Job (Admin)",
                "PUT",
                f"/admin/jobs/{created_job_id}",
                200,
                data=updated_job_data,
                use_admin=True
            )

        # Delete test (admin only)
        if created_test_id:
            self.run_test(
                "Delete Test (Admin)",
                "DELETE",
                f"/admin/tests/{created_test_id}",
                200,
                use_admin=True
            )

        # Delete job (admin only)
        if created_job_id:
            self.run_test(
                "Delete Job (Admin)",
                "DELETE", 
                f"/admin/jobs/{created_job_id}",
                200,
                use_admin=True
            )

    def test_payment_endpoints(self):
        """Test mock payment integration"""
        print("\n=== TESTING PAYMENT INTEGRATION ===")
        
        # Mock payment purchase (demo user)
        self.run_test(
            "Mock Payment Purchase",
            "POST",
            "/payment/mock-purchase",
            200
        )

    def run_all_tests(self):
        """Run comprehensive API testing"""
        print("🚀 Starting OET Learning Platform API Testing")
        print(f"Base URL: {self.base_url}")
        
        # Test authentication first
        if not self.test_auth_flow():
            print("❌ Authentication failed, stopping tests")
            return 1

        # Test all other endpoints
        self.test_tests_endpoints()
        self.test_jobs_endpoints() 
        self.test_admin_endpoints()
        self.test_payment_endpoints()

        # Print final results
        print(f"\n📊 FINAL RESULTS:")
        print(f"   Tests passed: {self.tests_passed}/{self.tests_run}")
        print(f"   Success rate: {(self.tests_passed/self.tests_run*100):.1f}%")
        
        return 0 if self.tests_passed == self.tests_run else 1

def main():
    tester = OETLearningPlatformTester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())