import User from '../models/User.js';
import Driver from '../models/Driver.js';
import db from '../db.js';

/**
 * Return authenticated user's profile + optional driver/passenger extras
 */
export const getMe = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Authentication required' });

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ error: 'User not found' });

    // Driver profile (if any)
    const driverProfile = await Driver.findByUserId(userId).catch(() => null);

    // Passenger preferences (stored as JSON on passenger_profiles)
    const [prefRows] = await db.query(
      `SELECT preferences FROM passenger_profiles WHERE user_id = ?`,
      [userId]
    );
    let passengerPreferences = null;
    if (prefRows && prefRows[0]?.preferences) {
      try {
        passengerPreferences = JSON.parse(prefRows[0].preferences);
      } catch (err) {
        console.error('Failed to parse passenger preferences', err);
      }
    }

    res.json({ user, driverProfile, passengerPreferences });
  } catch (err) {
    console.error('Error in getMe:', err);
    res.status(500).json({ error: 'Failed to load profile' });
  }
};

/**
 * Update authenticated user's core profile fields
 */
export const updateMe = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Authentication required' });

    const { fullname, phone, profile_picture, mood, music, bio, email } = req.body;

    const updates = {};
    if (fullname) updates.fullname = fullname;
    if (phone) updates.phone = phone;
    if (typeof profile_picture === 'string') updates.profile_picture = profile_picture;
    if (mood) updates.mood = mood;
    if (music) updates.music = music;
    if (email) updates.email = email;

    if (Object.keys(updates).length === 0 && !bio) {
      return res.status(400).json({ error: 'No fields to update' });
    }

    if (Object.keys(updates).length > 0) {
      await User.update(userId, updates);
    }

    // If driver bio provided, ensure driver profile exists then update
    if (bio !== undefined) {
      const driverProfile = await Driver.findByUserId(userId);
      if (!driverProfile) {
        await Driver.create(userId, bio);
      } else {
        await Driver.update(userId, { bio });
      }
    }

    const updatedUser = await User.findById(userId);
    const updatedDriver = await Driver.findByUserId(userId).catch(() => null);

    res.json({ user: updatedUser, driverProfile: updatedDriver });
  } catch (err) {
    console.error('Error updating profile:', err);
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ error: 'Email or phone already in use' });
    }
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

/**
 * Update personality/preferences for passenger profile
 */
export const updatePreferences = async (req, res) => {
  try {
    const userId = req.user?.id;
    if (!userId) return res.status(401).json({ error: 'Authentication required' });

    const preferences = req.body?.preferences;
    if (!preferences) return res.status(400).json({ error: 'Missing preferences payload' });

    const prefsString = JSON.stringify(preferences);

    await db.query(
      `INSERT INTO passenger_profiles (user_id, preferences, rating, ratings_count)
       VALUES (?, ?, 0, 0)
       ON DUPLICATE KEY UPDATE preferences = VALUES(preferences)`,
      [userId, prefsString]
    );

    res.json({ message: 'Preferences updated', preferences });
  } catch (err) {
    console.error('Error updating preferences:', err);
    res.status(500).json({ error: 'Failed to update preferences' });
  }
};
