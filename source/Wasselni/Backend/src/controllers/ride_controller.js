// src/controllers/ridesController.js
import db from '../db.js';

/*----------------------------------------------------------- create a ride -----------------------------------------*/ 
export const createRide = async (req, res) => {
  try {
    const { departure, destination, date, time, seats, price, payment, description, distance, filters } = req.body;

    // Get driver_id from JWT token
    const driver_id = req.user?.id;
    
    if (!driver_id) {
      return res.status(401).json({ error: 'Authentication required. Please login.' });
    }

    console.log('🚗 Creating ride for driver:', driver_id);

    // Ensure driver_profile exists for this user (create if missing)
    await db.query(
      `INSERT IGNORE INTO driver_profiles (user_id, bio, verified, rating, ratings_count, created_at)
       VALUES (?, NULL, 0, 0, 0, NOW())`,
      [driver_id]
    );

    // Convert filters object to JSON string for database storage
    const filtersJSON = filters ? JSON.stringify(filters) : null;

    const [result] = await db.query(
      `INSERT INTO publications
      (driver_id, depart, depart_lat, depart_lng, arrivee, arrivee_lat, arrivee_lng,
       date_depart, time_depart, places_total, places_available,
       price_per_passenger, details, filters, status)
      VALUES (?, ?, NULL, NULL, ?, NULL, NULL, ?, ?, ?, ?, ?, ?, ?, 'ACTIVE')`,
      [driver_id, departure, destination, date, time, seats, seats, price, description, filtersJSON]
    );

    res.status(201).json({
      message: 'Offre créée avec succès !',
      rideId: result.insertId
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erreur serveur lors de la création de l’offre' });
  }
};

/*----------------------------------------------------------- find a ride -----------------------------------------*/ 
export const getAllRides = async (req, res) => {
  try {
    const [rows] = await db.query(
  `SELECT p.id, p.depart AS departure, p.arrivee AS destination, p.date_depart AS date,
          p.time_depart AS time, p.places_total AS seats, p.price_per_passenger AS price,
          p.details AS description,
          p.filters,
          JSON_OBJECT(
            'id', p.driver_id,        -- <-- add driver id here
            'name', u.fullname,
            'photo', u.profile_picture,
            'rating', dp.rating,
            'ridesCount', dp.ratings_count,
            'verified', dp.verified
          ) AS driver
   FROM publications p
   JOIN driver_profiles dp ON dp.user_id = p.driver_id
   JOIN users u ON u.id = dp.user_id
   WHERE p.status = 'ACTIVE'
   ORDER BY p.date_depart ASC`
);

const rides = rows.map(r => ({
  ...r,
  driver: r.driver,   // already an object
  filters: typeof r.filters === 'string' ? JSON.parse(r.filters) : (r.filters || {  // Parse if string, or use object/defaults
    animals: false,
    luggage: false,
    ac: false,
    music: false,
    smoker: false,
    stops: false,
    disabled: false,
    plugs: false,
    recliningSeats: false,
    max2: false,
    instantBooking: false,
    femmes: false
  })
}));


    res.json(rides);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
};

/**
 * Get rides created by current driver
 */
export const getMyRides = async (req, res) => {
  try {
    const driver_id = req.user?.id;
    if (!driver_id) return res.status(401).json({ error: 'Authentication required' });

    const [rows] = await db.query(
      `SELECT p.*, 
              (SELECT COUNT(*) FROM reservations r WHERE r.publication_id = p.id AND r.status = 'CONFIRMED') AS confirmed_count,
              (SELECT COUNT(*) FROM reservations r WHERE r.publication_id = p.id AND r.status = 'PENDING') AS pending_count
       FROM publications p
       WHERE p.driver_id = ?
       ORDER BY p.date_depart DESC`,
      [driver_id]
    );

    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch rides' });
  }
};

/**
 * Cancel a ride (driver)
 */
export const cancelRide = async (req, res) => {
  try {
    const { id } = req.params;
    const driver_id = req.user?.id;
    if (!driver_id) return res.status(401).json({ error: 'Authentication required' });

    // Verify ownership
    const [rows] = await db.query(`SELECT * FROM publications WHERE id = ?`, [id]);
    const ride = rows[0];
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    if (ride.driver_id !== driver_id) return res.status(403).json({ error: 'Unauthorized' });

    // Get all passengers with confirmed/pending reservations
    const [passengers] = await db.query(
      `SELECT r.passenger_id, u.fullname, u.email 
       FROM reservations r
       JOIN users u ON u.id = r.passenger_id
       WHERE r.publication_id = ? AND r.status IN ('PENDING', 'CONFIRMED')`,
      [id]
    );

    // Cancel ride and related reservations
    await db.query(`UPDATE publications SET status = 'CANCELED', updated_at = NOW() WHERE id = ?`, [id]);
    await db.query(
      `UPDATE reservations SET status = 'CANCELED', updated_at = NOW() WHERE publication_id = ? AND status IN ('PENDING','CONFIRMED')`,
      [id]
    );

    // Notify all affected passengers
    for (const passenger of passengers) {
      await db.query(
        `INSERT INTO notifications (user_id, type, message, meta, is_read, created_at) 
         VALUES (?, 'ride_canceled', ?, ?, 0, NOW())`,
        [
          passenger.passenger_id,
          `The ride from ${ride.depart} to ${ride.arrivee} on ${new Date(ride.date_depart).toLocaleDateString()} has been canceled by the driver.`,
          JSON.stringify({ publication_id: id, driver_id })
        ]
      );
      console.log(`Notification sent to passenger ${passenger.fullname} (ID: ${passenger.passenger_id})`);
    }

    res.json({ 
      message: 'Ride canceled successfully.', 
      notifiedPassengers: passengers.length 
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to cancel ride' });
  }
};

/**
 * Get ride by ID with is_own_ride flag
 */
export const getRideById = async (req, res) => {
  try {
    const { id } = req.params;
    const current_user_id = req.user?.id; // May be undefined if not authenticated

    const [rows] = await db.query(
  `SELECT p.id, p.depart AS departure, p.arrivee AS destination, p.date_depart AS date,
          p.time_depart AS time, p.places_total AS seats, p.places_available,
          p.price_per_passenger AS price, p.details AS description, p.status,
          p.filters, p.driver_id,
          JSON_OBJECT(
            'id', u.id,
            'name', u.fullname,
            'photo', u.profile_picture,
            'rating', dp.rating,
            'ridesCount', dp.ratings_count,
            'verified', dp.verified
          ) AS driver
   FROM publications p
   JOIN driver_profiles dp ON dp.user_id = p.driver_id
   JOIN users u ON u.id = dp.user_id
   WHERE p.id = ?`,
  [id]
);


    if (rows.length === 0) {
      return res.status(404).json({ error: 'Ride not found' });
    }

    const ride = rows[0];

    // Determine if current user is the driver of this ride
    const is_own_ride = current_user_id ? ride.driver_id === current_user_id : false;

    // Parse filters
    const filters = typeof ride.filters === 'string' ? JSON.parse(ride.filters) : (ride.filters || {
      animals: false,
      luggage: false,
      ac: false,
      music: false,
      smoker: false,
      stops: false,
      disabled: false,
      plugs: false,
      recliningSeats: false,
      max2: false,
      instantBooking: false,
      femmes: false
    });

    res.json({
      ...ride,
      driver: ride.driver,
      filters,
      is_own_ride
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to fetch ride details' });
  }
};

/**
 * Update a ride (driver)
 */
export const updateRide = async (req, res) => {
  try {
    const { id } = req.params;
    const driver_id = req.user?.id;
    if (!driver_id) return res.status(401).json({ error: 'Authentication required' });

    const { date, time, price, description, filters } = req.body;

    // Verify ownership
    const [rows] = await db.query(`SELECT * FROM publications WHERE id = ?`, [id]);
    const ride = rows[0];
    if (!ride) return res.status(404).json({ error: 'Ride not found' });
    if (ride.driver_id !== driver_id) return res.status(403).json({ error: 'Unauthorized' });

    const filtersJSON = filters ? JSON.stringify(filters) : ride.filters;

    await db.query(
      `UPDATE publications 
       SET date_depart = COALESCE(?, date_depart),
           time_depart = COALESCE(?, time_depart),
           price_per_passenger = COALESCE(?, price_per_passenger),
           details = COALESCE(?, details),
           filters = COALESCE(?, filters),
           updated_at = NOW()
       WHERE id = ?`,
      [date, time, price, description, filtersJSON, id]
    );

    res.json({ message: 'Ride updated successfully.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Failed to update ride' });
  }
};