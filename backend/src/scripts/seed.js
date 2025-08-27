require('dotenv').config();
const connectDB = require('../config/db');
const Org = require('../models/Organization');
const User = require('../models/User');

(async ()=>{
  await connectDB();
  const org = await Org.create({ name: 'Acme LLC', domain: 'acme.co' });
  const admin = new User({ email:'admin@company.mn', fullName:'Admin', role:'admin' });
  await admin.setPassword('admin123');
  await admin.save();

  const operator = new User({ email:'ops@company.mn', fullName:'Operator', role:'operator' });
  await operator.setPassword('ops12345');
  await operator.save();

  const agent = new User({ email:'agent@company.mn', fullName:'Agent', role:'agent' });
  await agent.setPassword('agent12345');
  await agent.save();

  const customer = new User({ email:'user@acme.co', fullName:'Alice Customer', role:'customer', orgId: org._id });
  await customer.setPassword('customer123');
  await customer.save();

  console.log('Seed complete');
  process.exit(0);
})().catch(e=>{ console.error(e); process.exit(1); });
