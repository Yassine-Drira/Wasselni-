import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Driver from '../models/Driver.js';

const ACCESS_TOKEN_EXPIRES = '15m'; // short-lived
const REFRESH_TOKEN_EXPIRES = '30d'; // long-lived

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET) {
        throw new Error("JWT secrets are not set!");
    }

    // 1. Validate input
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    // 2. Find user by email
    const [users] = await User.findByEmail(email);
    if (!users || users.length === 0) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const user = users;
    console.log('User found:', users);

    // 3. Verify password
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    // 4. Prepare user data
    let userData = {
      id: user.id,
      cin: user.cin,
      fullname: user.fullname,
      email: user.email,
      phone: user.phone,
      profile_picture: user.profile_picture,
      role: user.role,
      mood: user.mood,
      music: user.music,
      status: user.status
    };

    // 5. If driver, add profile data
    if (user.role === 'DRIVER') {
      const driverProfile = await Driver.findByUserId(user.id);
      if (driverProfile) {
        userData.driver = {
          verified: driverProfile.verified,
          rating: driverProfile.rating,
          ratings_count: driverProfile.ratings_count,
          bio: driverProfile.bio
        };
      }
    }

    // 6. Generate access token
    const accessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRES }
    );

    // 7. Generate refresh token
    const refreshToken = jwt.sign(
      { userId: user.id },
      process.env.JWT_REFRESH_SECRET,
      { expiresIn: REFRESH_TOKEN_EXPIRES }
    );

    // 8. Set refresh token in HttpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production', // only over HTTPS in prod
      sameSite: 'strict',
      path: '/auth/refresh-token',
      maxAge: 30 * 24 * 60 * 60 * 1000 // 30 days in ms
    });

    // 9. Send response (without refresh token in body)
    return res.status(200).json({
      message: 'Login successful',
      token: accessToken,
      user: userData
    });

  } catch (err) {
    console.error('Login error:', err);
    return res.status(500).json({ error: 'Login failed. Please try again.' });
  }
};

// Refresh endpoint
export const refreshToken = async (req, res) => {
  try {
    const tokenFromCookie = req.cookies.refreshToken;

    if (!tokenFromCookie) {
      return res.status(400).json({ error: 'Refresh token is required.' });
    }

    // Verify refresh token
    const decoded = jwt.verify(
      tokenFromCookie,
      process.env.JWT_REFRESH_SECRET
    );

    // Get user
    const user = await User.findById(decoded.userId);
    if (!user || user.status !== 'ACTIVE') {
      return res.status(403).json({ error: 'Invalid refresh token.' });
    }

    // Generate new access token
    const newAccessToken = jwt.sign(
      { userId: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: ACCESS_TOKEN_EXPIRES }
    );

    return res.status(200).json({
      token: newAccessToken
    });

  } catch (err) {
    console.error('Refresh token error:', err);
    return res.status(403).json({ error: 'Invalid or expired refresh token.' });
  }
};


export const logout = (req, res) => {
  // Clear the refresh token cookie
  res.clearCookie('refreshToken', {
    httpOnly: true, // not accessible via JS
    secure: process.env.NODE_ENV === 'production', // only over HTTPS in production
    sameSite: 'strict', // CSRF protection
    path: '/' 
  });



  return res.status(200).json({ message: 'Logged out successfully.' });
};

export default logout;
