const axios = require('axios');

async function rapidAttack() {
  console.log('🚀 Starting RAPID Attack Simulation...');
  console.log('Sending 200 requests from ONE IP as fast as possible\n');
  
  const attackIP = '192.168.1.999';
  let successCount = 0;
  let blockedCount = 0;

  // Send all requests as fast as possible (no delay)
  const promises = [];
  
  for (let i = 0; i < 200; i++) {
    const promise = axios.get('http://localhost:3000/api/data', {
      headers: { 'X-Forwarded-For': attackIP }
    })
    .then(() => {
      successCount++;
    })
    .catch((error) => {
      if (error.response && (error.response.status === 429 || error.response.status === 403)) {
        blockedCount++;
      }
    });
    
    promises.push(promise);
  }

  console.log('Sending all 200 requests simultaneously...');
  await Promise.all(promises);

  console.log('\n✓ Rapid Attack Complete');
  console.log(`Attack IP: ${attackIP}`);
  console.log(`Total Requests: 200`);
  console.log(`Success: ${successCount}`);
  console.log(`Blocked: ${blockedCount}`);
  
  if (blockedCount > 0) {
    console.log('✅ SUCCESS: Rate limiting triggered!');
    console.log('Check dashboard: http://localhost:5173');
  } else {
    console.log('❌ No blocks - check backend logs');
  }
}

rapidAttack().catch(console.error);