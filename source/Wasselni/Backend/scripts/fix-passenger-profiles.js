import db from '../src/db.js';

/**
 * Ensures all users have corresponding passenger_profiles entries
 * Fixes foreign key constraint errors when creating reservations
 */
async function fixPassengerProfiles() {
  try {
    console.log(' Fixing passenger profiles...');

    // Insert missing passenger_profiles for all users
    const [result] = await db.query(`
      INSERT IGNORE INTO passenger_profiles (user_id, preferences, rating, ratings_count)
      SELECT id, NULL, 0.0, 0
      FROM users
      WHERE id NOT IN (SELECT user_id FROM passenger_profiles)
    `);

    console.log(` Fixed ${result.affectedRows} missing passenger profiles`);

    // Verify counts
    const [userCount] = await db.query('SELECT COUNT(*) as count FROM users');
    const [profileCount] = await db.query('SELECT COUNT(*) as count FROM passenger_profiles');
    
    console.log(` Users: ${userCount[0].count}, Passenger Profiles: ${profileCount[0].count}`);
    
    if (userCount[0].count === profileCount[0].count) {
      console.log(' All users now have passenger profiles');
    }

    process.exit(0);
  } catch (error) {
    console.error(' Error fixing passenger profiles:', error.message);
    process.exit(1);
  }
}

fixPassengerProfiles();
