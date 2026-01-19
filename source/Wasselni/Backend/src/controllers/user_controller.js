import crypto from 'crypto';
import User from '../models/User.js';

export const createUser = async (req, res) => {
  try {
    const {
      cin,
      fullname,
      email,
      phone,
      profile_picture,
      password, 
      role,
      mood,
      music,
      status
    } = req.body;

   
    if (!fullname || !email || !password) {
      return res.status(400).json({ error: "fullname, email, and password are required" });
    }

    
    const password_hash = crypto.createHash('sha256').update(password).digest('hex');

   
    const newUser = await User.create({
      cin,
      fullname,
      email,
      phone,
      profile_picture,
      password_hash,
      role,
      mood,
      music,
      status
    });

    // Return created user info (without password)
    res.status(201).json({
      id: newUser.id,
      cin: newUser.cin,
      fullname: newUser.fullname,
      email: newUser.email,
      phone: newUser.phone,
      profile_picture: newUser.profile_picture,
      role: newUser.role,
      mood: newUser.mood,
      music: newUser.music,
      status: newUser.status
    });

  } catch (err) {
    // Handle duplicate entry errors (unique fields)
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Duplicate value for unique field (cin, email, or phone)' });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }


};
export const selectAllUsers = async (req,res)=>{
  try {
    const users = await User.findAll();
    res.status(200).json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  } 
  
}


export const searchUsersByName = async (req, res) => {
  try {
    const { q } = req.query; // ?q=amen

    if (!q || q.trim() === "") {
      return res.status(400).json({ error: "Query parameter 'q' is required" });
    }

    const users = await User.findByNameLike(q);

    res.status(200).json(users);
  } catch (err) {
    console.error("Search error:", err);
    res.status(500).json({ error: "Internal server error" });
  }
};

