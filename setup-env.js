#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

console.log('🚀 Uno Scorekeeping App - Environment Setup\n');

rl.question('Enter your DATABASE_URL (from Supabase or your PostgreSQL connection): ', (databaseUrl) => {
  rl.question('Enter a JWT_SECRET (or press Enter for a random one): ', (jwtSecret) => {
    rl.close();
    
    // Generate a random JWT secret if none provided
    const secret = jwtSecret || Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
    
    const envContent = `# Database
DATABASE_URL="${databaseUrl}"

# JWT Secret
JWT_SECRET="${secret}"

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URL (for CORS)
FRONTEND_URL="http://localhost:3000"

# Render Configuration (for production)
RENDER_EXTERNAL_URL="https://your-app-name.onrender.com"
`;

    const envPath = path.join(__dirname, 'server', '.env');
    
    try {
      fs.writeFileSync(envPath, envContent);
      console.log('\n✅ Environment file created successfully!');
      console.log(`📁 Location: ${envPath}`);
      console.log('\n🔑 Your JWT_SECRET:', secret);
      console.log('\n📋 Next steps:');
      console.log('1. Run: npm run db:push');
      console.log('2. Run: npm run dev');
      console.log('3. Open: http://localhost:3000');
    } catch (error) {
      console.error('\n❌ Error creating environment file:', error.message);
      console.log('\n📝 Please create server/.env manually with the following content:');
      console.log('\n' + envContent);
    }
  });
}); 