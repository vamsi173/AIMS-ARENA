const fs = require('fs');

// Check if .env.local exists
if (fs.existsSync('.env.local')) {
  console.log('.env.local contents:');
  console.log(fs.readFileSync('.env.local', 'utf8'));
} else {
  console.log('.env.local does not exist');
}

// Check if there's any data in the database
// We can't directly access localStorage from Node.js, but we can check if MongoDB has data
console.log('To check MongoDB data, you would need to connect to the database directly.');
console.log('The server should be running on mongodb://127.0.0.1:27017/bookie by default.');