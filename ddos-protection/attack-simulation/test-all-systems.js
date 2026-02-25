const axios = require('axios');

async function targetProtectedEndpoints() {
  console.log('🎯 Targeting PROTECTED endpoints to trigger all systems...\n');
  
  // Test 1: Token Bucket Rate Limiter (rapid requests from single IP)
  console.log('🚀 Test 1: Token Bucket Rate Limiter');
  let tokenBucketBlocked = 0;
  for (let i = 0; i < 50; i++) {
    try {
      await axios.get('http://localhost:3000/api/data');
    } catch (error) {
      if (error.response?.status === 429) {
        tokenBucketBlocked++;
        if (tokenBucketBlocked === 1) console.log('✅ Token Bucket triggered!');
      }
    }
  }
  console.log(`Token Bucket blocks: ${tokenBucketBlocked}\n`);
  
  await new Promise(r => setTimeout(r, 2000));
  
  // Test 2: Brute Force Protection
  console.log('🔐 Test 2: Brute Force Protection');
  let bruteForceBlocked = 0;
  for (let i = 0; i < 20; i++) {
    try {
      await axios.post('http://localhost:3000/api/login', {
        username: 'admin',
        password: 'wrong'
      });
    } catch (error) {
      if (error.response?.status === 429 || error.response?.status === 403) {
        bruteForceBlocked++;
        if (bruteForceBlocked === 1) console.log('✅ Brute Force protection triggered!');
      }
    }
    await new Promise(r => setTimeout(r, 100));
  }
  console.log(`Brute Force blocks: ${bruteForceBlocked}\n`);
  
  await new Promise(r => setTimeout(r, 2000));
  
  // Test 3: Global RPS (high volume from multiple IPs)
  console.log('📊 Test 3: Global RPS Detection');
  let globalRPSBlocked = 0;
  const promises = [];
  
  for (let i = 0; i < 500; i++) {
    const fakeIP = `10.0.${Math.floor(i/254)}.${i%254 + 1}`;
    const promise = axios.get('http://localhost:3000/api/data', {
      headers: { 'X-Forwarded-For': fakeIP }
    }).catch(error => {
      if (error.response?.status === 429) {
        globalRPSBlocked++;
        if (globalRPSBlocked === 1) console.log('✅ Global RPS protection triggered!');
      }
    });
    promises.push(promise);
  }
  
  await Promise.all(promises);
  console.log(`Global RPS blocks: ${globalRPSBlocked}\n`);
  
  // Test 4: IP Reputation (suspicious behavior)
  console.log('🛡️ Test 4: IP Reputation System');
  let reputationBlocked = 0;
  const suspiciousIP = '192.168.100.100';
  
  for (let i = 0; i < 30; i++) {
    try {
      await axios.get('http://localhost:3000/api/data', {
        headers: { 'X-Forwarded-For': suspiciousIP }
      });
    } catch (error) {
      if (error.response?.status === 403) {
        reputationBlocked++;
        if (reputationBlocked === 1) console.log('✅ IP Reputation system triggered!');
      }
    }
    await new Promise(r => setTimeout(r, 50));
  }
  console.log(`IP Reputation blocks: ${reputationBlocked}\n`);
  
  console.log('========================================');
  console.log('📋 FINAL RESULTS:');
  console.log('========================================');
  console.log(`🪣 Token Bucket: ${tokenBucketBlocked > 0 ? '✅ ACTIVE' : '❌ INACTIVE'}`);
  console.log(`🔐 Brute Force: ${bruteForceBlocked > 0 ? '✅ ACTIVE' : '❌ INACTIVE'}`);
  console.log(`📊 Global RPS: ${globalRPSBlocked > 0 ? '✅ ACTIVE' : '❌ INACTIVE'}`);
  console.log(`🛡️ IP Reputation: ${reputationBlocked > 0 ? '✅ ACTIVE' : '❌ INACTIVE'}`);
  console.log('========================================');
  console.log('Check dashboard: http://localhost:5173');
}

targetProtectedEndpoints().catch(console.error);