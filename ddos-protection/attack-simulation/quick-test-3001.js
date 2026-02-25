const axios = require('axios');

async function quickTest() {
  console.log('🧪 Quick Test on Port 3001...\n');
  
  let successCount = 0;
  let blockedCount = 0;
  
  for (let i = 0; i < 150; i++) {
    try {
      await axios.get('http://localhost:3001/api/data', {
        headers: { 'X-Forwarded-For': '192.168.1.999' }
      });
      successCount++;
    } catch (error) {
      if (error.response && (error.response.status === 429 || error.response.status === 403)) {
        blockedCount++;
      }
    }
    
    if (i % 25 === 0) {
      console.log(`Progress: ${i}/150 | Success: ${successCount} | Blocked: ${blockedCount}`);
    }
  }
  
  console.log(`\n✓ Results: Success: ${successCount} | Blocked: ${blockedCount}`);
  
  if (blockedCount > 0) {
    console.log('✅ SUCCESS: Backend is working!');
    console.log('Now open: http://localhost:5173');
  }
}

quickTest();