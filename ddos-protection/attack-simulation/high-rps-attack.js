const axios = require('axios');

// Simulate high RPS attack to trigger emergency mode
async function highRPSAttack() {
  console.log('🚀 Starting High RPS Attack Simulation...');
  console.log('Attempting to trigger emergency mode (2000+ RPS)\n');
  
  const generateIP = () => {
    return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  };

  let successCount = 0;
  let blockedCount = 0;
  const startTime = Date.now();

  // Send 3000 requests as fast as possible
  const promises = [];
  for (let i = 0; i < 3000; i++) {
    const randomIP = generateIP();
    
    const promise = axios.get('http://localhost:3000/api/data', {
      headers: { 'X-Forwarded-For': randomIP }
    })
    .then(() => successCount++)
    .catch((error) => {
      if (error.response && (error.response.status === 429 || error.response.status === 403)) {
        blockedCount++;
      }
    });
    
    promises.push(promise);
    
    if (i % 500 === 0) {
      console.log(`Sent: ${i}/3000 requests`);
    }
  }

  await Promise.all(promises);
  
  const duration = (Date.now() - startTime) / 1000;
  const actualRPS = Math.round(3000 / duration);

  console.log('\n✓ High RPS Attack Simulation Complete');
  console.log(`Total Requests: 3000`);
  console.log(`Duration: ${duration.toFixed(2)}s`);
  console.log(`Actual RPS: ${actualRPS}`);
  console.log(`Success: ${successCount}`);
  console.log(`Blocked: ${blockedCount}`);
  console.log(`\nEmergency mode should be ${actualRPS > 2000 ? 'ACTIVATED' : 'NOT activated'}`);
}

highRPSAttack().catch(console.error);
