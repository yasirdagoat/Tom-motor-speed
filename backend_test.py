#!/usr/bin/env python3

import requests
import sys
import json
from datetime import datetime

class TomSpeedAPITester:
    def __init__(self, base_url="https://workshop-hub-53.preview.emergentagent.com/api"):
        self.base_url = base_url
        self.tests_run = 0
        self.tests_passed = 0
        self.results = []

    def run_test(self, name, method, endpoint, expected_status, data=None, headers=None):
        """Run a single API test"""
        url = f"{self.base_url}/{endpoint}"
        if headers is None:
            headers = {'Content-Type': 'application/json'}

        self.tests_run += 1
        print(f"\n🔍 Testing {name}...")
        print(f"   URL: {url}")
        
        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            else:
                response = requests.request(method, url, json=data, headers=headers, timeout=10)

            success = response.status_code == expected_status
            
            if success:
                self.tests_passed += 1
                print(f"✅ PASSED - Status: {response.status_code}")
                try:
                    response_data = response.json()
                    print(f"   Response: {json.dumps(response_data, indent=2)[:200]}...")
                except:
                    print(f"   Response: {response.text[:200]}...")
            else:
                print(f"❌ FAILED - Expected {expected_status}, got {response.status_code}")
                print(f"   Response: {response.text[:200]}...")

            self.results.append({
                "test": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": response.status_code,
                "success": success,
                "response_preview": response.text[:100] if not success else "OK"
            })

            return success, response.json() if success and response.text else {}

        except Exception as e:
            print(f"❌ FAILED - Error: {str(e)}")
            self.results.append({
                "test": name,
                "method": method,
                "endpoint": endpoint,
                "expected_status": expected_status,
                "actual_status": "ERROR",
                "success": False,
                "response_preview": str(e)
            })
            return False, {}

    def test_root_endpoint(self):
        """Test root API endpoint"""
        return self.run_test("Root API", "GET", "", 200)

    def test_seed_products(self):
        """Test seeding products"""
        return self.run_test("Seed Products", "POST", "seed", 200)

    def test_get_products(self):
        """Test getting all products"""
        success, response = self.run_test("Get All Products", "GET", "products", 200)
        if success:
            products = response
            print(f"   Found {len(products)} products")
            if len(products) >= 8:
                print("✅ Expected 8+ products found")
            else:
                print(f"⚠️  Expected 8+ products, found {len(products)}")
        return success, response

    def test_get_categories(self):
        """Test getting product categories"""
        success, response = self.run_test("Get Categories", "GET", "categories", 200)
        if success:
            categories = response
            print(f"   Found categories: {categories}")
        return success, response

    def test_get_products_by_category(self):
        """Test filtering products by category"""
        return self.run_test("Get Products by Category", "GET", "products?kategori=Oli & Filter", 200)

    def test_search_products(self):
        """Test searching products"""
        return self.run_test("Search Products", "GET", "products?search=oli", 200)

    def test_create_booking(self):
        """Test creating a booking"""
        booking_data = {
            "nama": "Test User",
            "telepon": "081234567890",
            "email": "test@example.com",
            "merek_mobil": "Toyota",
            "tipe_mobil": "Avanza",
            "plat_nomor": "B 1234 ABC",
            "layanan": "Servis Berkala",
            "tanggal": "2024-02-15",
            "waktu": "09:00",
            "catatan": "Test booking from API test"
        }
        return self.run_test("Create Booking", "POST", "bookings", 200, booking_data)

    def test_get_bookings(self):
        """Test getting all bookings"""
        return self.run_test("Get All Bookings", "GET", "bookings", 200)

    def test_create_contact(self):
        """Test creating a contact message"""
        contact_data = {
            "nama": "Test Contact",
            "email": "contact@example.com",
            "telepon": "081234567890",
            "pesan": "This is a test contact message from API testing"
        }
        return self.run_test("Create Contact", "POST", "contact", 200, contact_data)

    def test_checkout_flow(self):
        """Test checkout flow"""
        # First get products to get valid product IDs
        success, products = self.test_get_products()
        if not success or not products:
            print("❌ Cannot test checkout - no products available")
            return False, {}

        # Use first product for checkout test
        product_id = products[0]["id"]
        checkout_data = {
            "product_ids": [product_id],
            "quantities": [1],
            "origin_url": "https://workshop-hub-53.preview.emergentagent.com"
        }
        return self.run_test("Create Checkout Session", "POST", "checkout", 200, checkout_data)

    def run_all_tests(self):
        """Run all API tests"""
        print("🚀 Starting TomSpeed API Tests")
        print("=" * 50)

        # Test basic endpoints
        self.test_root_endpoint()
        self.test_seed_products()
        
        # Test products
        self.test_get_products()
        self.test_get_categories()
        self.test_get_products_by_category()
        self.test_search_products()
        
        # Test bookings
        self.test_create_booking()
        self.test_get_bookings()
        
        # Test contact
        self.test_create_contact()
        
        # Test checkout (requires Stripe)
        self.test_checkout_flow()

        # Print summary
        print("\n" + "=" * 50)
        print(f"📊 Test Results: {self.tests_passed}/{self.tests_run} passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return 0
        else:
            print("❌ Some tests failed")
            print("\nFailed tests:")
            for result in self.results:
                if not result["success"]:
                    print(f"  - {result['test']}: {result['response_preview']}")
            return 1

def main():
    tester = TomSpeedAPITester()
    return tester.run_all_tests()

if __name__ == "__main__":
    sys.exit(main())