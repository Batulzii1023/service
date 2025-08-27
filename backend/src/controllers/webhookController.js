const Ticket = require('../models/Ticket');
const Activity = require('../models/TicketActivity');
const Org = require('../models/Organization');
const User = require('../models/User');

function extractCode(subject=''){
  const m = subject.match(/\[(TCK-[A-Z0-9]+)\]/i);
  return m ? m[1] : null;
}

function makeCode(){
  const s = Math.random().toString(36).substring(2, 8).toUpperCase();
  return 'TCK-' + s;
}

// Expected JSON payload from Inbound Email service (simplified):
// { from: "alice@client.co", subject: "...", text: "body", html: "<p>..</p>", attachments: [{name,url,size}] }
exports.emailInbound = async (req,res,next)=>{
  try{
    const { from, subject, text, attachments=[] } = req.body || {};
    if(!from || !subject) return res.status(400).json({error:'Invalid email payload'});
    const domain = (from.split('@')[1] || '').toLowerCase();
    const org = await Org.findOne({ domain }) || await Org.findOne({ name: domain.split('.')[0] });
    let requester = await User.findOne({ email: from });
    if(!requester && org){
      requester = await User.create({ email: from, fullName: from.split('@')[0], role:'customer', orgId: org._id, passwordHash: '$2a$10$9g8R1zv3c6zLV7ZhI9R.4uW8S13vIUI2qgE1aYp.UkH1qZyT7eZ7e' }); // random hash placeholder
    }

    const code = extractCode(subject);
    if(code){
      // append comment
      const t = await Ticket.findOne({ code });
      if(!t) return res.status(404).json({error:'Ticket not found'});
      await Activity.create({ ticketId: t._id, actorId: requester?._id, type:'comment', message: text || '(no text)', attachments });
      return res.json({ ok:true, mode:'append', ticketId: t._id });
    }else{
      // create new ticket
      const t = await Ticket.create({
        orgId: org?._id || null,
        requesterId: requester?._id || null,
        subject, description: text || '', channel:'email', status:'open', attachments, code: makeCode()
      });
      await Activity.create({ ticketId: t._id, actorId: requester?._id, type:'update', message:'Ticket created via email' });
      return res.status(201).json({ ok:true, mode:'create', code: t.code, ticketId: t._id });
    }
  }catch(e){ next(e); }
};
