const axios = require('axios');

// Simulate distributed attack from 1000 unique IPs
async function distributedAttack() {
  console.log('🚀 Starting Distributed Attack Simulation...');
  console.log('Simulating 1000 unique IPs with low-rate requests\n');
  
  const generateIP = () => {
    return `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  };

  const ips = Array.from({ length: 1000 }, () => generateIP());
  let successCount = 0;
  let blockedCount = 0;

  for (let i = 0; i < 5000; i++) {
    const randomIP = ips[Math.floor(Math.random() * ips.length)];
    
    try {
      await axios.get('http://localhost:3000/api/data', {
        headers: { 'X-Forwarded-For': randomIP }
      });
      successCount++;
    } catch (error) {
      if (error.response && error.response.status === 429) {
        blockedCount++;
      }
    }
    
    if (i % 100 === 0) {
      console.log(`Progress: ${i}/5000 requests | Success: ${successCount} | Blocked: ${blockedCount}`);
    }
    
    // Low-rate: 10ms delay between requests
    await new Promise(resolve => setTimeout(resolve, 10));
  }

  console.log('\n✓ Distributed Attack Simulation Complete');
  console.log(`Total Requests: 5000`);
  console.log(`Unique IPs: ${ips.length}`);
  console.log(`Success: ${successCount}`);
  console.log(`Blocked: ${blockedCount}`);
}

distributedAttack().catch(console.error);
