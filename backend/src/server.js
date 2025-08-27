const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const ticketRoutes = require('./routes/tickets');
const adminRoutes = require('./routes/admin');
const webhookRoutes = require('./routes/webhooks');

dotenv.config();
const app = express();
app.use(express.json({limit:'2mb'}));
app.use(express.urlencoded({extended:true}));
app.use(morgan('dev'));

const allow = (process.env.ALLOW_ORIGINS || '*').split(',');
app.use(cors({ origin: allow, credentials: true }));

connectDB();

app.get('/', (req,res)=> res.json({ok:true, name:'Helpdesk API'}));
app.use('/auth', authRoutes);
app.use('/tickets', ticketRoutes);
app.use('/admin', adminRoutes);
app.use('/webhooks', webhookRoutes);

// Global error handler
app.use((err, req, res, next)=>{
  console.error('Error:', err);
  res.status(err.status || 500).json({ error: err.message || 'Server error' });
});

const port = process.env.PORT || 4000;
app.listen(port, ()=> console.log(`API listening on :${port}`));
