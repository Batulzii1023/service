const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Org = require('../models/Organization');

function sign(u){
  return jwt.sign({ id: u._id.toString(), role: u.role, orgId: u.orgId?.toString() || null }, process.env.JWT_SECRET || 'devsecret', { expiresIn: '7d' });
}

exports.register = async (req,res,next)=>{
  try{
    const { email, password, fullName, role='customer', orgName, orgDomain } = req.body;
    let org = null;
    if(orgName){
      org = await Org.findOne({ name: orgName }) || await Org.create({ name: orgName, domain: orgDomain });
    }
    const u = new User({ email, fullName, role, orgId: org?._id });
    await u.setPassword(password);
    await u.save();
    const token = sign(u);
    res.json({ token, user: { id: u._id, email: u.email, fullName: u.fullName, role: u.role, orgId: u.orgId } });
  }catch(e){ next(e); }
};

exports.login = async (req,res,next)=>{
  try{
    const { email, password } = req.body;
    const u = await User.findOne({ email });
    if(!u) return res.status(401).json({error:'Invalid credentials'});
    const ok = await u.checkPassword(password);
    if(!ok) return res.status(401).json({error:'Invalid credentials'});
    const token = sign(u);
    res.json({ token, user: { id: u._id, email: u.email, fullName: u.fullName, role: u.role, orgId: u.orgId } });
  }catch(e){ next(e); }
};

exports.me = async (req,res)=>{
  res.json({ user: req.user || null });
};
