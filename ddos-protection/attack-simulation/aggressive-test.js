const axios = require('axios');

async function aggressiveTest() {
  console.log('🔥 AGGRESSIVE TEST - Force triggering all systems...\n');
  
  // Test 1: Token Bucket - Rapid fire from same IP
  console.log('🪣 Token Bucket Test - 20 rapid requests');
  let tokenBlocked = 0;
  for (let i = 0; i < 20; i++) {
    try {
      await axios.get('http://localhost:3000/api/data');
      console.log(`Request ${i+1}: SUCCESS`);
    } catch (error) {
      if (error.response?.status === 429) {
        tokenBlocked++;
        console.log(`Request ${i+1}: BLOCKED by Token Bucket`);
      }
    }
  }
  
  await new Promise(r => setTimeout(r, 1000));
  
  // Test 2: Global RPS - 200 requests simultaneously
  console.log('\n📊 Global RPS Test - 200 simultaneous requests');
  let globalBlocked = 0;
  const promises = [];
  
  for (let i = 0; i < 200; i++) {
    const promise = axios.get('http://localhost:3000/api/data', {
      headers: { 'X-Forwarded-For': `10.0.0.${i % 255}` }
    }).catch(error => {
      if (error.response?.status === 429) {
        globalBlocked++;
        console.log(`Global RPS BLOCKED request ${i+1}`);
      }
    });
    promises.push(promise);
  }
  
  await Promise.all(promises);
  
  await new Promise(r => setTimeout(r, 1000));
  
  // Test 3: IP Reputation - Multiple violations from same IP
  console.log('\n🛡️ IP Reputation Test - Creating violations');
  let repBlocked = 0;
  const badIP = '192.168.1.100';
  
  // Create token depletions
  for (let i = 0; i < 15; i++) {
    try {
      await axios.get('http://localhost:3000/api/data', {
        headers: { 'X-Forwarded-For': badIP }
      });
    } catch (error) {
      if (error.response?.status === 403) {
        repBlocked++;
        console.log(`IP Reputation BLOCKED request ${i+1}`);
        break;
      }
    }
  }
  
  // Create failed logins
  for (let i = 0; i < 5; i++) {
    try {
      await axios.post('http://localhost:3000/api/login', {
        username: 'admin',
        password: 'wrong'
      }, {
        headers: { 'X-Forwarded-For': badIP }
      });
    } catch (error) {
      if (error.response?.status === 403) {
        repBlocked++;
        console.log(`IP Reputation BLOCKED login ${i+1}`);
        break;
      }
    }
    await new Promise(r => setTimeout(r, 100));
  }
  
  console.log('\n========================================');
  console.log('🔥 AGGRESSIVE TEST RESULTS:');
  console.log('========================================');
  console.log(`🪣 Token Bucket: ${tokenBlocked > 0 ? '✅ TRIGGERED' : '❌ NOT TRIGGERED'} (${tokenBlocked} blocks)`);
  console.log(`📊 Global RPS: ${globalBlocked > 0 ? '✅ TRIGGERED' : '❌ NOT TRIGGERED'} (${globalBlocked} blocks)`);
  console.log(`🛡️ IP Reputation: ${repBlocked > 0 ? '✅ TRIGGERED' : '❌ NOT TRIGGERED'} (${repBlocked} blocks)`);
  console.log('========================================');
  
  if (tokenBlocked === 0 && globalBlocked === 0 && repBlocked === 0) {
    console.log('⚠️  Backend may need restart to pick up new config');
    console.log('💡 Try: Ctrl+C the backend and restart it');
  }
}

aggressiveTest().catch(console.error);