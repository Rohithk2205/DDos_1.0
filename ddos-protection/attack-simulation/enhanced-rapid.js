const axios = require('axios');

async function enhancedRapidAttack() {
  console.log('🚀 Starting ENHANCED RAPID Attack...');
  console.log('Sending 1000 requests as fast as possible\n');
  
  let successCount = 0;
  let blockedCount = 0;
  let errorCount = 0;

  for (let i = 0; i < 1000; i++) {
    try {
      const response = await axios.get('http://localhost:3000/', {
        timeout: 1000
      });
      successCount++;
      if (i % 100 === 0) console.log(`✅ Request ${i + 1}: SUCCESS`);
    } catch (error) {
      if (error.response?.status === 429) {
        blockedCount++;
        if (blockedCount % 10 === 1) console.log(`🚫 Request ${i + 1}: RATE LIMITED`);
      } else {
        errorCount++;
      }
    }
  }

  console.log('\n✓ Enhanced Rapid Attack Complete');
  console.log(`Total: 1000 | Success: ${successCount} | Blocked: ${blockedCount} | Errors: ${errorCount}`);
  
  if (blockedCount > 0) {
    console.log('✅ SUCCESS: Rate limiting triggered!');
  } else {
    console.log('❌ No rate limiting detected');
  }
}

enhancedRapidAttack().catch(console.error);