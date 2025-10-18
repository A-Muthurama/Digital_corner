import requests
import sys
import json
import time
from datetime import datetime
import base64
import os

class DigitalCornerAPITester:
    def __init__(self, base_url="https://digital-corner.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.seller_token = None
        self.buyer_token = None
        self.seller_user = None
        self.buyer_user = None
        self.product_id = None
        self.session_id = None
        self.tests_run = 0
        self.tests_passed = 0
        self.failed_tests = []

    def log_test(self, name, success, details=""):
        """Log test results"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name} - PASSED")
        else:
            print(f"❌ {name} - FAILED: {details}")
            self.failed_tests.append({"test": name, "error": details})

    def test_api_endpoint(self, method, endpoint, expected_status, data=None, headers=None, files=None):
        """Generic API test method"""
        url = f"{self.api_url}/{endpoint}"
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers)
            elif method == 'POST':
                if files:
                    response = requests.post(url, data=data, files=files, headers=headers)
                else:
                    response = requests.post(url, json=data, headers=headers)
            elif method == 'PUT':
                response = requests.put(url, json=data, headers=headers)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers)

            success = response.status_code == expected_status
            return success, response.json() if success and response.content else {}, response.status_code

        except Exception as e:
            return False, {"error": str(e)}, 0

    def test_user_registration(self):
        """Test user registration for both seller and buyer"""
        print("\n🔍 Testing User Registration...")
        
        # Test seller registration
        seller_data = {
            "email": f"seller_{int(time.time())}@test.com",
            "password": "TestPass123!",
            "name": "Test Seller",
            "role": {"buyer": True, "seller": True}
        }
        
        success, response, status = self.test_api_endpoint(
            "POST", "auth/register", 200, seller_data
        )
        
        if success and 'access_token' in response:
            self.seller_token = response['access_token']
            self.seller_user = response['user']
            self.log_test("Seller Registration", True)
        else:
            self.log_test("Seller Registration", False, f"Status: {status}, Response: {response}")
            return False

        # Test buyer registration
        buyer_data = {
            "email": f"buyer_{int(time.time())}@test.com",
            "password": "TestPass123!",
            "name": "Test Buyer",
            "role": {"buyer": True, "seller": False}
        }
        
        success, response, status = self.test_api_endpoint(
            "POST", "auth/register", 200, buyer_data
        )
        
        if success and 'access_token' in response:
            self.buyer_token = response['access_token']
            self.buyer_user = response['user']
            self.log_test("Buyer Registration", True)
            return True
        else:
            self.log_test("Buyer Registration", False, f"Status: {status}, Response: {response}")
            return False

    def test_user_login(self):
        """Test user login"""
        print("\n🔍 Testing User Login...")
        
        # Test seller login
        login_data = {
            "email": self.seller_user['email'],
            "password": "TestPass123!"
        }
        
        success, response, status = self.test_api_endpoint(
            "POST", "auth/login", 200, login_data
        )
        
        if success and 'access_token' in response:
            self.log_test("Seller Login", True)
        else:
            self.log_test("Seller Login", False, f"Status: {status}, Response: {response}")

    def test_auth_me(self):
        """Test getting current user info"""
        print("\n🔍 Testing Auth Me Endpoint...")
        
        headers = {'Authorization': f'Bearer {self.seller_token}'}
        success, response, status = self.test_api_endpoint(
            "GET", "auth/me", 200, headers=headers
        )
        
        if success and response.get('email') == self.seller_user['email']:
            self.log_test("Auth Me", True)
        else:
            self.log_test("Auth Me", False, f"Status: {status}, Response: {response}")

    def test_categories(self):
        """Test getting categories"""
        print("\n🔍 Testing Categories...")
        
        success, response, status = self.test_api_endpoint(
            "GET", "stats/categories", 200
        )
        
        if success and isinstance(response, list) and len(response) > 0:
            self.log_test("Get Categories", True)
        else:
            self.log_test("Get Categories", False, f"Status: {status}, Response: {response}")

    def test_product_upload(self):
        """Test product upload"""
        print("\n🔍 Testing Product Upload...")
        
        # Create a test file
        test_content = "This is a test digital product file content."
        
        headers = {'Authorization': f'Bearer {self.seller_token}'}
        
        # Prepare form data
        data = {
            'title': 'Test Digital Product',
            'description': 'A test product for API testing',
            'category': 'documents',
            'price': '9.99'
        }
        
        files = {
            'file': ('test_product.txt', test_content, 'text/plain')
        }
        
        try:
            url = f"{self.api_url}/products"
            response = requests.post(url, data=data, files=files, headers=headers)
            
            if response.status_code == 200:
                product_data = response.json()
                self.product_id = product_data['id']
                self.log_test("Product Upload", True)
                return True
            else:
                self.log_test("Product Upload", False, f"Status: {response.status_code}, Response: {response.text}")
                return False
        except Exception as e:
            self.log_test("Product Upload", False, str(e))
            return False

    def test_get_products(self):
        """Test getting products list"""
        print("\n🔍 Testing Get Products...")
        
        success, response, status = self.test_api_endpoint(
            "GET", "products", 200
        )
        
        if success and isinstance(response, list):
            self.log_test("Get Products", True)
            # Test search functionality
            success, response, status = self.test_api_endpoint(
                "GET", "products?search=Test", 200
            )
            if success:
                self.log_test("Product Search", True)
            else:
                self.log_test("Product Search", False, f"Status: {status}")
        else:
            self.log_test("Get Products", False, f"Status: {status}, Response: {response}")

    def test_get_product_detail(self):
        """Test getting product details"""
        print("\n🔍 Testing Product Detail...")
        
        if not self.product_id:
            self.log_test("Product Detail", False, "No product ID available")
            return
        
        success, response, status = self.test_api_endpoint(
            "GET", f"products/{self.product_id}", 200
        )
        
        if success and response.get('id') == self.product_id:
            self.log_test("Product Detail", True)
        else:
            self.log_test("Product Detail", False, f"Status: {status}, Response: {response}")

    def test_seller_products(self):
        """Test getting seller's products"""
        print("\n🔍 Testing Seller Products...")
        
        headers = {'Authorization': f'Bearer {self.seller_token}'}
        success, response, status = self.test_api_endpoint(
            "GET", "my-products", 200, headers=headers
        )
        
        if success and isinstance(response, list):
            self.log_test("Seller Products", True)
        else:
            self.log_test("Seller Products", False, f"Status: {status}, Response: {response}")

    def test_stripe_checkout(self):
        """Test Stripe checkout creation"""
        print("\n🔍 Testing Stripe Checkout...")
        
        if not self.product_id:
            self.log_test("Stripe Checkout", False, "No product ID available")
            return False
        
        headers = {'Authorization': f'Bearer {self.buyer_token}'}
        origin_url = self.base_url
        
        try:
            url = f"{self.api_url}/checkout/stripe?product_id={self.product_id}&origin_url={origin_url}"
            response = requests.post(url, json={}, headers=headers)
            
            if response.status_code == 200:
                checkout_data = response.json()
                if 'url' in checkout_data and 'session_id' in checkout_data:
                    self.session_id = checkout_data['session_id']
                    self.log_test("Stripe Checkout", True)
                    return True
                else:
                    self.log_test("Stripe Checkout", False, f"Missing URL or session_id in response: {checkout_data}")
            else:
                self.log_test("Stripe Checkout", False, f"Status: {response.status_code}, Response: {response.text}")
        except Exception as e:
            self.log_test("Stripe Checkout", False, str(e))
        
        return False

    def test_checkout_status(self):
        """Test checkout status polling"""
        print("\n🔍 Testing Checkout Status...")
        
        if not self.session_id:
            self.log_test("Checkout Status", False, "No session ID available")
            return
        
        headers = {'Authorization': f'Bearer {self.buyer_token}'}
        success, response, status = self.test_api_endpoint(
            "GET", f"checkout/status/{self.session_id}", 200, headers=headers
        )
        
        if success and 'status' in response:
            self.log_test("Checkout Status", True)
        else:
            self.log_test("Checkout Status", False, f"Status: {status}, Response: {response}")

    def test_orders(self):
        """Test getting user orders"""
        print("\n🔍 Testing Orders...")
        
        headers = {'Authorization': f'Bearer {self.buyer_token}'}
        success, response, status = self.test_api_endpoint(
            "GET", "orders", 200, headers=headers
        )
        
        if success and isinstance(response, list):
            self.log_test("Get Orders", True)
        else:
            self.log_test("Get Orders", False, f"Status: {status}, Response: {response}")

    def test_seller_sales(self):
        """Test seller sales stats"""
        print("\n🔍 Testing Seller Sales...")
        
        headers = {'Authorization': f'Bearer {self.seller_token}'}
        success, response, status = self.test_api_endpoint(
            "GET", "seller/sales", 200, headers=headers
        )
        
        if success and 'total_sales' in response and 'total_revenue' in response:
            self.log_test("Seller Sales", True)
        else:
            self.log_test("Seller Sales", False, f"Status: {status}, Response: {response}")

    def test_reviews(self):
        """Test reviews functionality"""
        print("\n🔍 Testing Reviews...")
        
        if not self.product_id:
            self.log_test("Get Reviews", False, "No product ID available")
            return
        
        # Test getting reviews
        success, response, status = self.test_api_endpoint(
            "GET", f"products/{self.product_id}/reviews", 200
        )
        
        if success and isinstance(response, list):
            self.log_test("Get Reviews", True)
        else:
            self.log_test("Get Reviews", False, f"Status: {status}, Response: {response}")

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting Digital Corner API Tests...")
        print(f"Testing against: {self.base_url}")
        
        # Test user registration and authentication
        if not self.test_user_registration():
            print("❌ Registration failed, stopping tests")
            return self.generate_report()
        
        self.test_user_login()
        self.test_auth_me()
        
        # Test product functionality
        self.test_categories()
        if self.test_product_upload():
            self.test_get_products()
            self.test_get_product_detail()
            self.test_seller_products()
            
            # Test payment functionality
            if self.test_stripe_checkout():
                self.test_checkout_status()
            
            self.test_orders()
            self.test_seller_sales()
            self.test_reviews()
        
        return self.generate_report()

    def generate_report(self):
        """Generate test report"""
        print(f"\n📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for test in self.failed_tests:
                print(f"  - {test['test']}: {test['error']}")
        
        success_rate = (self.tests_passed / self.tests_run * 100) if self.tests_run > 0 else 0
        
        return {
            "total_tests": self.tests_run,
            "passed_tests": self.tests_passed,
            "failed_tests": len(self.failed_tests),
            "success_rate": success_rate,
            "failures": self.failed_tests
        }

def main():
    tester = DigitalCornerAPITester()
    results = tester.run_all_tests()
    
    # Return appropriate exit code
    return 0 if results["failed_tests"] == 0 else 1

if __name__ == "__main__":
    sys.exit(main())