const Ticket = require('../models/Ticket');
const Activity = require('../models/TicketActivity');
const User = require('../models/User');

function makeCode(){
  const s = Math.random().toString(36).substring(2, 8).toUpperCase();
  return 'TCK-' + s;
}

exports.create = async (req,res,next)=>{
  try{
    const { subject, description, priority='normal', category='other', attachments=[] } = req.body;
    const t = await Ticket.create({
      orgId: req.user?.orgId || null,
      requesterId: req.user?.id || null,
      subject, description, channel: 'portal', status:'open', priority, category, attachments,
      code: makeCode()
    });
    await Activity.create({ ticketId: t._id, actorId: req.user?.id, type: 'update', message: 'Ticket created' });
    res.status(201).json(t);
  }catch(e){ next(e); }
};

exports.list = async (req,res,next)=>{
  try{
    const { status, mine } = req.query;
    const filter = {};
    if(status) filter.status = status;
    // Role-based visibility
    if(req.user?.role === 'customer'){
      filter.requesterId = req.user.id;
      if(req.user.orgId) filter.orgId = req.user.orgId;
    } else if(req.user?.role === 'agent'){
      // agent sees assigned to them
      filter.$or = [{ assigneeId: req.user.id }];
      if(req.user.orgId) filter.orgId = req.user.orgId;
    } else if(req.user?.role === 'operator'){
      // operator sees all in same org (or all if no org)
      if(req.user.orgId) filter.orgId = req.user.orgId;
    } else if(req.user?.role === 'admin'){
      // sees all
    } else {
      // unauthenticated? show nothing
      filter._id = null;
    }
    const tickets = await Ticket.find(filter).sort({ createdAt: -1 }).limit(200);
    res.json(tickets);
  }catch(e){ next(e); }
};

exports.getOne = async (req,res,next)=>{
  try{
    const t = await Ticket.findById(req.params.id);
    if(!t) return res.status(404).json({error:'Not found'});
    // authorization check: customers can only see own
    if(req.user?.role === 'customer' && t.requesterId?.toString() !== req.user.id){
      return res.status(403).json({error:'Forbidden'});
    }
    const activities = await Activity.find({ ticketId: t._id }).sort({ createdAt: 1 });
    res.json({ ticket: t, activities });
  }catch(e){ next(e); }
};

exports.comment = async (req,res,next)=>{
  try{
    const { message } = req.body;
    const t = await Ticket.findById(req.params.id);
    if(!t) return res.status(404).json({error:'Not found'});
    if(req.user?.role === 'customer' && t.requesterId?.toString() !== req.user.id){
      return res.status(403).json({error:'Forbidden'});
    }
    const a = await Activity.create({ ticketId: t._id, actorId: req.user?.id, type:'comment', message });
    res.status(201).json(a);
  }catch(e){ next(e); }
};

exports.assign = async (req,res,next)=>{
  try{
    const { assigneeId } = req.body;
    const t = await Ticket.findByIdAndUpdate(req.params.id, { assigneeId }, { new:true });
    await Activity.create({ ticketId: t._id, actorId: req.user?.id, type:'assign', toAssigneeId: assigneeId, message:'Assigned' });
    res.json(t);
  }catch(e){ next(e); }
};

exports.status = async (req,res,next)=>{
  try{
    const { status } = req.body;
    const t = await Ticket.findById(req.params.id);
    if(!t) return res.status(404).json({error:'Not found'});
    const from = t.status;
    t.status = status;
    await t.save();
    await Activity.create({ ticketId: t._id, actorId: req.user?.id, type:'status_change', fromStatus: from, toStatus: status });
    res.json(t);
  }catch(e){ next(e); }
};
