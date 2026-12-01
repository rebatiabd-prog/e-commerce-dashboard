const os = require('os');
const nets = os.networkInterfaces();
console.log('Network Interfaces:');
for (const [name, list] of Object.entries(nets)) {
  for (const net of list) {
    if (net.family === 'IPv4') {
      console.log(`- ${name}: ${net.address} (internal: ${net.internal})`);
    }
  }
}
