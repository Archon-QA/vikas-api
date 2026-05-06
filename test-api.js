#!/usr/bin/env node

/**
 * Test script for Vikas Karyana Store Public API
 * Run: node test-api.js
 */

const http = require('http');

const BASE_URL = 'http://localhost:3000';

// Helper function to make HTTP requests
function request(method, path, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const options = {
      method,
      hostname: url.hostname,
      port: url.port,
      path: url.pathname + url.search,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => (data += chunk));
      res.on('end', () => {
        try {
          resolve({
            status: res.statusCode,
            body: JSON.parse(data)
          });
        } catch (e) {
          resolve({
            status: res.statusCode,
            body: data
          });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(JSON.stringify(body));
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing Vikas Karyana Store Public API\n');

  try {
    // Test 1: Health Check
    console.log('1️⃣  Testing Health Check...');
    const health = await request('GET', '/api/health');
    console.log(`✅ Status: ${health.status}`);
    console.log(`   API Status: ${health.body.status}\n`);

    // Test 2: Get All Products
    console.log('2️⃣  Testing GET /api/products...');
    const products = await request('GET', '/api/products');
    console.log(`✅ Status: ${products.status}`);
    console.log(`   Total Products: ${products.body.data.total}`);
    if (products.body.data.products.length > 0) {
      console.log(`   Sample: ${products.body.data.products[0].name} (₹${products.body.data.products[0].price})\n`);
    }

    // Test 3: Get Single Product
    console.log('3️⃣  Testing GET /api/products/:id...');
    const singleProduct = await request('GET', '/api/products/1');
    console.log(`✅ Status: ${singleProduct.status}`);
    console.log(`   Product: ${singleProduct.body.data.product.name}\n`);

    // Test 4: Get Categories
    console.log('4️⃣  Testing GET /api/categories...');
    const categories = await request('GET', '/api/categories');
    console.log(`✅ Status: ${categories.status}`);
    console.log(`   Categories: ${categories.body.data.categories.map(c => c.name).join(', ')}\n`);

    // Test 5: Submit Order (valid)
    console.log('5️⃣  Testing POST /api/orders (VALID)...');
    const validOrder = await request('POST', '/api/orders', {
      customer_name: 'Test User',
      customer_phone: '9876543210',
      customer_email: 'test@example.com',
      delivery_address: '123 Test Street, Panchkula, Haryana 134112',
      order_items: [
        { id: 1, qty: 1 },
        { id: 2, qty: 2 }
      ]
    });
    console.log(`✅ Status: ${validOrder.status}`);
    if (validOrder.status === 201) {
      console.log(`   Order Reference: ${validOrder.body.data.order_ref}`);
      console.log(`   Total Amount: ₹${validOrder.body.data.total_amount}`);
      console.log(`   Delivery Fee: ₹${validOrder.body.data.delivery_fee}\n`);
      global.orderRef = validOrder.body.data.order_ref;
      global.orderId = validOrder.body.data.order_id;
    }

    // Test 6: Submit Order (invalid phone)
    console.log('6️⃣  Testing POST /api/orders (INVALID PHONE)...');
    const invalidPhoneOrder = await request('POST', '/api/orders', {
      customer_name: 'Test User',
      customer_phone: '1234567890',
      customer_email: 'test@example.com',
      delivery_address: '123 Test Street, Panchkula',
      order_items: [{ id: 1, qty: 1 }]
    });
    console.log(`✅ Status: ${invalidPhoneOrder.status}`);
    console.log(`   Error: ${invalidPhoneOrder.body.error}\n`);

    // Test 7: Submit Order (invalid address)
    console.log('7️⃣  Testing POST /api/orders (SHORT ADDRESS)...');
    const shortAddressOrder = await request('POST', '/api/orders', {
      customer_name: 'Test User',
      customer_phone: '9876543210',
      customer_email: 'test@example.com',
      delivery_address: 'Short',
      order_items: [{ id: 1, qty: 1 }]
    });
    console.log(`✅ Status: ${shortAddressOrder.status}`);
    console.log(`   Error: ${shortAddressOrder.body.error}\n`);

    // Test 8: Get Order (if order was created)
    if (global.orderRef) {
      console.log('8️⃣  Testing GET /api/orders/:order_ref...');
      const orderStatus = await request('GET', `/api/orders/${global.orderRef}`);
      console.log(`✅ Status: ${orderStatus.status}`);
      console.log(`   Order Status: ${orderStatus.body.data.order.status}`);
      console.log(`   Payment Status: ${orderStatus.body.data.order.payment_status}\n`);

      // Test 9: Create Payment
      console.log('9️⃣  Testing POST /api/payments/create...');
      const createPayment = await request('POST', '/api/payments/create', {
        order_id: global.orderId,
        total_amount: validOrder.body.data.total_amount
      });
      console.log(`✅ Status: ${createPayment.status}`);
      console.log(`   Razorpay Order ID: ${createPayment.body.data.razorpay_order_id}\n`);

      // Test 10: Initiate COD
      console.log('🔟 Testing POST /api/payments/cod...');
      const codPayment = await request('POST', '/api/payments/cod', {
        order_id: global.orderId
      });
      console.log(`✅ Status: ${codPayment.status}`);
      console.log(`   Payment Method: ${codPayment.body.data.payment_method}`);
      console.log(`   Order Status: ${codPayment.body.data.status}\n`);
    }

    console.log('✨ All tests completed successfully!');
  } catch (error) {
    console.error('❌ Test Error:', error.message);
    process.exit(1);
  }
}

// Give server time to start
setTimeout(runTests, 1000);
