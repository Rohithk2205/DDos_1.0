const axios = require('axios');

async function enhancedDistributedAttack() {
  console.log('🚀 Starting ENHANCED DISTRIBUTED Attack...');
  console.log('High RPS from multiple IPs to trigger global detection\n');
  
  let successCount = 0;
  let blockedCount = 0;
  let errorCount = 0;

  // Generate 100 fake IPs
  const ips = Array.from({length: 100}, (_, i) => `192.168.${Math.floor(i/254)}.${i%254 + 1}`);
  
  // Send 2000 requests rapidly (targeting 2000+ RPS threshold)
  const promises = [];
  
  for (let i = 0; i < 2000; i++) {
    const randomIP = ips[i % ips.length];
    
    const promise = axios.get('http://localhost:3000/', {
      headers: { 'X-Forwarded-For': randomIP },
      timeout: 1000
    })
    .then(() => {
      successCount++;
    })
    .catch((error) => {
      if (error.response?.status === 429) {
        blockedCount++;
      } else {
        errorCount++;
      }
    });
    
    promises.push(promise);
    
    // Send in batches to create high RPS
    if (i % 100 === 99) {
      await Promise.all(promises.splice(0, 100));
      console.log(`Batch ${Math.floor(i/100) + 1}/20 - Success: ${successCount}, Blocked: ${blockedCount}`);
    }
  }
  
  // Wait for remaining requests
  await Promise.all(promises);

  console.log('\n✓ Enhanced Distributed Attack Complete');
  console.log(`Total: 2000 | Success: ${successCount} | Blocked: ${blockedCount} | Errors: ${errorCount}`);
  
  if (blockedCount > 0) {
    console.log('✅ SUCCESS: Global RPS protection triggered!');
  } else {
    console.log('❌ No global RPS protection detected');
  }
}

enhancedDistributedAttack().catch(console.error);