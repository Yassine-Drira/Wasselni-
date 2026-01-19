import crypto from 'crypto';
import User from '../models/User.js';
import Driver from '../models/Driver.js';

export const createDriver = async (req, res) => {
  try {
    const {
      cin,
      fullname,
      email,
      phone,
      profile_picture,
      password,
      mood,
      music,
      bio
    } = req.body;

    if (!fullname || !email || !password) {
      return res.status(400).json({ error: "fullname, email, and password are required" });
    }

    // Hash password
    const password_hash = crypto.createHash('sha256').update(password).digest('hex');

    // Create user with role DRIVER
    const newUser = await User.create({
      cin,
      fullname,
      email,
      phone,
      profile_picture,
      password_hash,
      role: 'DRIVER',
      mood,
      music,
      status: 'PENDING'
    });

    // Create driver profile linked to this user
    const driverProfile = await Driver.create(newUser.id, bio);

    res.status(201).json({
      user: {
        id: newUser.id,
        fullname: newUser.fullname,
        email: newUser.email,
        role: newUser.role
      },
      driverProfile
    });

  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Duplicate value for unique field (cin, email, or phone)' });
    }
    console.error(err);
    res.status(500).json({ error: 'Internal server error' });
  }
};
