const axios = require('axios');

async function testBackend() {
  console.log('🧪 Testing Backend Functionality...\n');
  
  try {
    // Test 1: Basic API endpoint
    console.log('Test 1: Basic API endpoint');
    const response = await axios.get('http://localhost:3000/api/data');
    console.log('✓ API Response:', response.data);
    
    // Test 2: Admin metrics
    console.log('\nTest 2: Admin metrics');
    const metrics = await axios.get('http://localhost:3000/admin/metrics');
    console.log('✓ Metrics:', metrics.data);
    
    // Test 3: Send 150 requests from same IP to trigger rate limit
    console.log('\nTest 3: Rate limit test (150 requests from same IP)');
    let successCount = 0;
    let blockedCount = 0;
    
    for (let i = 0; i < 150; i++) {
      try {
        await axios.get('http://localhost:3000/api/data', {
          headers: { 'X-Forwarded-For': '192.168.1.999' }
        });
        successCount++;
      } catch (error) {
        if (error.response && (error.response.status === 429 || error.response.status === 403)) {
          blockedCount++;
        }
      }
      
      if (i % 25 === 0) {
        console.log(`  Progress: ${i}/150 | Success: ${successCount} | Blocked: ${blockedCount}`);
      }
    }
    
    console.log(`\n✓ Final Results: Success: ${successCount} | Blocked: ${blockedCount}`);
    
    if (blockedCount > 0) {
      console.log('✅ SUCCESS: Rate limiting is working!');
    } else {
      console.log('❌ ISSUE: No requests were blocked');
    }
    
    // Test 4: Check metrics after attack
    console.log('\nTest 4: Metrics after attack');
    const finalMetrics = await axios.get('http://localhost:3000/admin/metrics');
    console.log('✓ Final Metrics:', finalMetrics.data);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Backend is not running! Start it with:');
      console.log('cd "C:\\Projects_mini_Project_01\\DDOS DEMO1\\ddos-protection\\backend"');
      console.log('npm start');
    }
  }
}

testBackend();