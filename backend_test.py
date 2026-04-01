import requests
import sys
import json
from datetime import datetime


class WIFI5GSAPITester:
    def __init__(self, base_url="http://localhost:8000"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        self.tests_run += 1
        if success:
            self.tests_passed += 1
        self.test_results.append(
            {
                "test": name,
                "success": success,
                "details": details,
                "timestamp": datetime.now().isoformat(),
            }
        )
        status = "PASSED" if success else "FAILED"
        print(f"{status} - {name}")
        if details:
            print(f"   Details: {details}")

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        url = f"{self.api_url}/{endpoint}"
        test_headers = {"Content-Type": "application/json"}
        if self.token:
            test_headers["Authorization"] = f"Bearer {self.token}"
        if headers:
            test_headers.update(headers)
        try:
            if method == "GET":
                response = requests.get(url, headers=test_headers, timeout=10)
            elif method == "POST":
                response = requests.post(url, json=data, headers=test_headers, timeout=10)
            elif method == "PUT":
                response = requests.put(url, json=data, headers=test_headers, timeout=10)
            elif method == "DELETE":
                response = requests.delete(url, headers=test_headers, timeout=10)
            else:
                self.log_test(name, False, "Bad method")
                return False, {}

            success = response.status_code == expected_status
            details = f"Status: {response.status_code}"
            if success:
                try:
                    response_data = response.json()
                    details += f", Response: {json.dumps(response_data, indent=2)[:200]}..."
                    self.log_test(name, True, details)
                    return True, response_data
                except Exception:
                    self.log_test(name, True, details)
                    return True, {}
            else:
                try:
                    error_data = response.json()
                    details += f", Error: {error_data}"
                except Exception:
                    details += f", Error: {response.text[:100]}"
                self.log_test(name, False, details)
                return False, {}
        except Exception as e:
            self.log_test(name, False, f"Exception: {str(e)}")
            return False, {}

    def test_root_endpoint(self):
        return self.run_test("Root API", "GET", "", 200)

    def test_plans_endpoint(self):
        success, data = self.run_test("Get Plans", "GET", "plans", 200)
        if success and isinstance(data, list) and len(data) == 3:
            expected_plans = ["100m", "300m", "500m"]
            plan_ids = [plan.get("id") for plan in data]
            if all(pid in expected_plans for pid in plan_ids):
                self.log_test(
                    "Plans Structure Validation",
                    True,
                    f"Found all 3 plans: {plan_ids}",
                )
                return True, data
            self.log_test(
                "Plans Structure Validation",
                False,
                f"Unexpected ids: {plan_ids}",
            )
        return success, data

    def test_individual_plan(self, plan_id):
        return self.run_test(f"Get Plan {plan_id}", "GET", f"plans/{plan_id}", 200)

    def test_user_registration(self):
        timestamp = datetime.now().strftime("%H%M%S")
        test_user_data = {
            "email": f"test{timestamp}@wifi5gs.com",
            "password": "Test123!",
            "name": f"Test User {timestamp}",
            "phone": "1234567890",
            "cedula": "12345678",
        }
        success, data = self.run_test(
            "User Registration", "POST", "auth/register", 200, test_user_data
        )
        if success and "access_token" in data:
            self.token = data["access_token"]
            self.test_email = test_user_data["email"]
            return True, data
        return success, data

    def test_user_login(self):
        if not hasattr(self, "test_email"):
            self.log_test("User Login", False, "No test user email")
            return False, {}
        login_data = {"email": self.test_email, "password": "Test123!"}
        success, data = self.run_test("User Login", "POST", "auth/login", 200, login_data)
        if success and "access_token" in data:
            self.token = data["access_token"]
        return success, data

    def test_get_current_user(self):
        if not self.token:
            self.log_test("Get Current User", False, "No token")
            return False, {}
        return self.run_test("Get Current User", "GET", "auth/me", 200)

    def test_chat_endpoint(self):
        if not self.token:
            self.log_test("Chat Test", False, "No token")
            return False, {}
        chat_data = {
            "message": "Hola, quiero información sobre el plan de 100M",
            "plan_id": "100m",
        }
        return self.run_test("Chat with Bot", "POST", "chat", 200, chat_data)

    def test_activation_codes_endpoint(self):
        if not self.token:
            self.log_test("Get Activation Codes", False, "No token")
            return False, {}
        return self.run_test("Get Activation Codes", "GET", "activation-codes", 200)

    def test_chat_activation_flow(self):
        if not self.token:
            self.log_test("Chat Activation Flow", False, "No token")
            return False, {}
        activation_data = {"message": "activar plan", "plan_id": "100m"}
        success, data = self.run_test(
            "Chat Activation Request", "POST", "chat", 200, activation_data
        )
        if success and data.get("activation_code"):
            self.log_test(
                "Activation Code Generated",
                True,
                f"Code: {data['activation_code']}",
            )
            return True, data
        return success, data

    def test_invalid_endpoints(self):
        self.run_test("Invalid Plan", "GET", "plans/invalid", 404)
        old_token = self.token
        self.token = None
        self.run_test("Unauthorized Chat", "POST", "chat", 401, {"message": "test"})
        self.token = old_token

    def run_all_tests(self):
        print("Starting WIFI5GS API Tests...")
        print(f"Base URL: {self.base_url}")
        print("=" * 60)
        self.test_root_endpoint()
        success, plans = self.test_plans_endpoint()
        if success and plans:
            for plan in plans[:2]:
                self.test_individual_plan(plan["id"])
        self.test_user_registration()
        self.test_user_login()
        self.test_get_current_user()
        self.test_chat_endpoint()
        self.test_activation_codes_endpoint()
        self.test_chat_activation_flow()
        self.test_invalid_endpoints()
        print("\n" + "=" * 60)
        print(f"Summary: {self.tests_passed}/{self.tests_run} tests passed")
        return 0 if self.tests_passed == self.tests_run else 1


def main():
    tester = WIFI5GSAPITester()
    return tester.run_all_tests()


if __name__ == "__main__":
    sys.exit(main())
