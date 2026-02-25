const axios = require('axios');

// Simulate attack from fewer IPs with more requests each
async function focusedAttack() {
  console.log('🚀 Starting Focused Attack Simulation...');
  console.log('Simulating 10 IPs with 150 requests each (will trigger rate limit)\n');
  
  const attackIPs = [
    '192.168.1.100',
    '192.168.1.101', 
    '192.168.1.102',
    '192.168.1.103',
    '192.168.1.104',
    '10.0.0.100',
    '10.0.0.101',
    '10.0.0.102',
    '172.16.0.100',
    '172.16.0.101'
  ];

  let successCount = 0;
  let blockedCount = 0;

  for (let i = 0; i < 1500; i++) {
    const ip = attackIPs[i % attackIPs.length];
    
    try {
      await axios.get('http://localhost:3000/api/data', {
        headers: { 'X-Forwarded-For': ip }
      });
      successCount++;
    } catch (error) {
      if (error.response && (error.response.status === 429 || error.response.status === 403)) {
        blockedCount++;
      }
    }
    
    if (i % 100 === 0) {
      console.log(`Progress: ${i}/1500 requests | Success: ${successCount} | Blocked: ${blockedCount}`);
    }
    
    // Small delay to see rate limiting in action
    await new Promise(resolve => setTimeout(resolve, 20));
  }

  console.log('\n✓ Focused Attack Simulation Complete');
  console.log(`Total Requests: 1500`);
  console.log(`Attack IPs: ${attackIPs.length}`);
  console.log(`Avg Requests per IP: ${1500 / attackIPs.length}`);
  console.log(`Success: ${successCount}`);
  console.log(`Blocked: ${blockedCount}`);
  console.log(`\nEach IP sent ~150 requests (above 100 threshold)`);
}

focusedAttack().catch(console.error);