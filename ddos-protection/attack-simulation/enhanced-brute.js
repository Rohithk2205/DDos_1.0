const axios = require('axios');

async function enhancedBruteForce() {
  console.log('🚀 Starting ENHANCED BRUTE FORCE Attack...');
  console.log('Attempting 200 login attempts\n');
  
  let successCount = 0;
  let blockedCount = 0;
  let errorCount = 0;

  for (let i = 0; i < 200; i++) {
    try {
      const response = await axios.post('http://localhost:3000/api/login', {
        username: 'admin',
        password: `wrong_password_${i}`
      }, {
        timeout: 2000
      });
      successCount++;
    } catch (error) {
      if (error.response?.status === 429 || error.response?.status === 403) {
        blockedCount++;
        if (blockedCount % 5 === 1) console.log(`🚫 Attempt ${i + 1}: BLOCKED`);
      } else {
        errorCount++;
        if (i % 20 === 0) console.log(`❌ Attempt ${i + 1}: ${error.response?.status || 'ERROR'}`);
      }
    }
    
    await new Promise(resolve => setTimeout(resolve, 50));
  }

  console.log('\n✓ Enhanced Brute Force Complete');
  console.log(`Total: 200 | Success: ${successCount} | Blocked: ${blockedCount} | Errors: ${errorCount}`);
  
  if (blockedCount > 0) {
    console.log('✅ SUCCESS: Brute force protection triggered!');
  } else {
    console.log('❌ No brute force protection detected');
  }
}

enhancedBruteForce().catch(console.error);