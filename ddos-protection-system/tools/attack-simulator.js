const axios = require('axios');

const TARGET = 'http://localhost:3000/api/test';
const ATTACK_TYPES = {
  RATE_LIMIT: 'rate_limit',
  DISTRIBUTED: 'distributed',
  BRUTE_FORCE: 'brute_force'
};

class AttackSimulator {
  
  // Simulate rate limit attack from single IP
  async simulateRateLimitAttack(requests = 200, delay = 10) {
    console.log(`\n🔴 Simulating Rate Limit Attack: ${requests} requests`);
    
    for (let i = 0; i < requests; i++) {
      try {
        await axios.get(TARGET);
        process.stdout.write(`\rSent: ${i + 1}/${requests}`);
      } catch (error) {
        if (error.response?.status === 429) {
          console.log(`\n✅ Rate limit triggered at request ${i + 1}`);
          break;
        }
      }
      await this.sleep(delay);
    }
  }

  // Simulate distributed attack (many IPs, low traffic each)
  async simulateDistributedAttack(duration = 60) {
    console.log(`\n🌐 Simulating Distributed Attack for ${duration} seconds`);
    console.log('Note: This simulates the pattern, actual IPs will be same');
    
    const startTime = Date.now();
    let count = 0;
    
    while ((Date.now() - startTime) / 1000 < duration) {
      try {
        await axios.get(TARGET);
        count++;
        process.stdout.write(`\rRequests sent: ${count}`);
      } catch (error) {
        // Continue even if blocked
      }
      await this.sleep(100); // Low rate per "IP"
    }
    
    console.log(`\n✅ Sent ${count} requests over ${duration} seconds`);
  }

  // Simulate brute force login attack
  async simulateBruteForceAttack(attempts = 10) {
    console.log(`\n🔐 Simulating Brute Force Attack: ${attempts} attempts`);
    
    for (let i = 0; i < attempts; i++) {
      try {
        await axios.post('http://localhost:3000/api/auth/login', {
          username: 'admin',
          password: `wrong_password_${i}`
        });
      } catch (error) {
        if (error.response?.status === 429) {
          console.log(`\n✅ Brute force protection triggered at attempt ${i + 1}`);
          break;
        }
        process.stdout.write(`\rAttempt: ${i + 1}/${attempts} - Failed`);
      }
      await this.sleep(500);
    }
  }

  // Simulate high RPS to trigger anomaly detection
  async simulateAnomalyAttack(rps = 500, duration = 30) {
    console.log(`\n📊 Simulating Anomaly Attack: ${rps} RPS for ${duration}s`);
    
    const startTime = Date.now();
    let count = 0;
    const delayMs = 1000 / rps;
    
    const interval = setInterval(async () => {
      if ((Date.now() - startTime) / 1000 >= duration) {
        clearInterval(interval);
        console.log(`\n✅ Sent ${count} requests (avg ${(count / duration).toFixed(0)} RPS)`);
        return;
      }
      
      try {
        await axios.get(TARGET);
        count++;
        process.stdout.write(`\rRequests: ${count} | RPS: ${(count / ((Date.now() - startTime) / 1000)).toFixed(0)}`);
      } catch (error) {
        // Continue
      }
    }, delayMs);
  }

  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// CLI Interface
const simulator = new AttackSimulator();
const args = process.argv.slice(2);
const attackType = args[0];

console.log('========================================');
console.log('DDoS Attack Simulator');
console.log('========================================');

switch(attackType) {
  case 'rate':
    simulator.simulateRateLimitAttack(200, 10);
    break;
  
  case 'distributed':
    simulator.simulateDistributedAttack(60);
    break;
  
  case 'brute':
    simulator.simulateBruteForceAttack(10);
    break;
  
  case 'anomaly':
    simulator.simulateAnomalyAttack(500, 30);
    break;
  
  case 'all':
    (async () => {
      await simulator.simulateRateLimitAttack(150, 10);
      await simulator.sleep(5000);
      await simulator.simulateBruteForceAttack(10);
      await simulator.sleep(5000);
      await simulator.simulateAnomalyAttack(300, 20);
    })();
    break;
  
  default:
    console.log('\nUsage: node tools/attack-simulator.js [type]');
    console.log('\nAttack Types:');
    console.log('  rate        - Rate limit attack (single IP, high traffic)');
    console.log('  distributed - Distributed attack (many IPs, low traffic)');
    console.log('  brute       - Brute force login attack');
    console.log('  anomaly     - High RPS anomaly attack');
    console.log('  all         - Run all attack types sequentially');
    console.log('\nExample: node tools/attack-simulator.js rate');
}
