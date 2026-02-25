const axios = require('axios');

// Simulate brute force login attack
async function bruteForceAttack() {
  console.log('🚀 Starting Brute Force Attack Simulation...');
  console.log('Simulating credential stuffing from multiple IPs\n');
  
  const attackIPs = [
    '103.45.12.8',
    '185.220.5.9',
    '91.203.5.14',
    '45.142.212.61',
    '198.51.100.8'
  ];
  
  const usernames = ['admin', 'root', 'user', 'test', 'demo', 'administrator'];
  let successCount = 0;
  let blockedCount = 0;

  for (let i = 0; i < 500; i++) {
    const ip = attackIPs[i % attackIPs.length];
    const username = usernames[i % usernames.length];
    
    try {
      await axios.post('http://localhost:3000/api/login', 
        { username, password: 'wrong_password_' + i },
        { headers: { 'X-Forwarded-For': ip } }
      );
      successCount++;
    } catch (error) {
      if (error.response && error.response.status === 403) {
        blockedCount++;
      }
    }
    
    if (i % 50 === 0) {
      console.log(`Progress: ${i}/500 attempts | Success: ${successCount} | Blocked: ${blockedCount}`);
    }
    
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.log('\n✓ Brute Force Attack Simulation Complete');
  console.log(`Total Attempts: 500`);
  console.log(`Attacking IPs: ${attackIPs.length}`);
  console.log(`Success: ${successCount}`);
  console.log(`Blocked: ${blockedCount}`);
}

bruteForceAttack().catch(console.error);
