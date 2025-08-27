const mongoose = require('mongoose');

module.exports = async function connectDB(){
  const uri = process.env.MONGO_URI || 'mongodb://localhost:27017/helpdesk';
  try {
    await mongoose.connect(uri, { });
    console.log('MongoDB connected');
  } catch (e){
    console.error('Mongo error:', e.message);
    process.exit(1);
  }
};
