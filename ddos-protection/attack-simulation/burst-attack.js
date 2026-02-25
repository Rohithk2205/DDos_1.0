const axios = require('axios');

// Simulate burst attack to deplete token buckets
async function burstAttack() {
  console.log('🚀 Starting Burst Attack Simulation...');
  console.log('Testing token bucket depletion with rapid requests\n');
  
  const attackIPs = [
    '203.0.113.5',
    '198.51.100.8',
    '192.0.2.15',
    '203.0.113.42'
  ];

  let successCount = 0;
  let blockedCount = 0;

  for (let i = 0; i < 1000; i++) {
    const ip = attackIPs[i % attackIPs.length];
    
    try {
      await axios.get('http://localhost:3000/api/data', {
        headers: { 'X-Forwarded-For': ip }
      });
      successCount++;
    } catch (error) {
      if (error.response && error.response.status === 429) {
        blockedCount++;
      }
    }
    
    if (i % 100 === 0) {
      console.log(`Progress: ${i}/1000 requests | Success: ${successCount} | Blocked: ${blockedCount}`);
    }
    
    // Rapid fire: 5ms delay
    await new Promise(resolve => setTimeout(resolve, 5));
  }

  console.log('\n✓ Burst Attack Simulation Complete');
  console.log(`Total Requests: 1000`);
  console.log(`Attacking IPs: ${attackIPs.length}`);
  console.log(`Success: ${successCount}`);
  console.log(`Blocked: ${blockedCount}`);
}

burstAttack().catch(console.error);
