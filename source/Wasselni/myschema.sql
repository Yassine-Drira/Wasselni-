-- Table: admin
CREATE DATABASE Wasselni;
CREATE TABLE `admin` (
  `idAdmin` INT NOT NULL AUTO_INCREMENT,
  `passkey` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL,
  `Name` VARCHAR(100) NOT NULL,
  `LastName` VARCHAR(100) NOT NULL,
  PRIMARY KEY (`idAdmin`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: audit_logs
CREATE TABLE `audit_logs` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT DEFAULT NULL,
  `action` VARCHAR(150) NOT NULL,
  `resource` VARCHAR(150) DEFAULT NULL,
  `resource_id` VARCHAR(100) DEFAULT NULL,
  `payload` JSON DEFAULT NULL,
  `ip` VARCHAR(50) DEFAULT NULL,
  `user_agent` VARCHAR(255) DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `action` (`action`),
  CONSTRAINT `audit_logs_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: complaints
CREATE TABLE `complaints` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `payment_id` BIGINT DEFAULT NULL,
  `reservation_id` BIGINT DEFAULT NULL,
  `subject` VARCHAR(255) NOT NULL,
  `description` TEXT,
  `status` ENUM('OPEN','IN_PROGRESS','CLOSED') DEFAULT 'OPEN',
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `payment_id` (`payment_id`),
  KEY `reservation_id` (`reservation_id`),
  KEY `status` (`status`),
  CONSTRAINT `complaints_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `complaints_ibfk_2` FOREIGN KEY (`payment_id`) REFERENCES `payments` (`id`) ON DELETE SET NULL,
  CONSTRAINT `complaints_ibfk_3` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: conversations
CREATE TABLE `conversations` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user1_id` BIGINT NOT NULL,
  `user2_id` BIGINT NOT NULL,
  `last_message` TEXT,
  `last_message_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `last_message_sender` BIGINT DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_pair` (`user1_id`,`user2_id`),
  KEY `user2_id` (`user2_id`),
  CONSTRAINT `conversations_ibfk_1` FOREIGN KEY (`user1_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `conversations_ibfk_2` FOREIGN KEY (`user2_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: driver_locations
CREATE TABLE `driver_locations` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `driver_id` BIGINT NOT NULL,
  `lat` DECIMAL(9,6) NOT NULL,
  `lng` DECIMAL(9,6) NOT NULL,
  `heading` FLOAT DEFAULT NULL,
  `speed` FLOAT DEFAULT NULL,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `driver_id` (`driver_id`),
  KEY `updated_at` (`updated_at`),
  CONSTRAINT `driver_locations_ibfk_1` FOREIGN KEY (`driver_id`) REFERENCES `driver_profiles` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: driver_profiles
CREATE TABLE `driver_profiles` (
  `user_id` BIGINT NOT NULL,
  `verified` TINYINT(1) DEFAULT '0',
  `rating` FLOAT DEFAULT '0',
  `ratings_count` INT DEFAULT '0',
  `bio` TEXT,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `driver_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: leaderboard_cache
CREATE TABLE `leaderboard_cache` (
  `user_id` BIGINT NOT NULL,
  `role` ENUM('PASSENGER','DRIVER') DEFAULT NULL,
  `points` BIGINT DEFAULT '0',
  `avg_rating` FLOAT DEFAULT '0',
  `ratings_count` INT DEFAULT '0',
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`user_id`),
  CONSTRAINT `leaderboard_cache_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: messages
CREATE TABLE `messages` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `sender_id` BIGINT NOT NULL,
  `receiver_id` BIGINT NOT NULL,
  `content` TEXT NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `read_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `sender_id` (`sender_id`),
  KEY `receiver_id` (`receiver_id`),
  CONSTRAINT `messages_ibfk_1` FOREIGN KEY (`sender_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  CONSTRAINT `messages_ibfk_2` FOREIGN KEY (`receiver_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: passenger_profiles
CREATE TABLE `passenger_profiles` (
  `user_id` BIGINT NOT NULL,
  `preferences` JSON DEFAULT NULL,
  `rating` FLOAT DEFAULT '0',
  `ratings_count` INT DEFAULT '0',
  PRIMARY KEY (`user_id`),
  CONSTRAINT `passenger_profiles_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- Table: payments
CREATE TABLE `payments` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `reservation_id` BIGINT DEFAULT NULL,
  `external_payment_id` VARCHAR(200) DEFAULT NULL,
  `provider` VARCHAR(100) DEFAULT NULL,
  `method` ENUM('CASH','CARD','WALLET','EXTERNAL') DEFAULT 'EXTERNAL',
  `status` ENUM('PENDING','PAID','FAILED','REFUNDED') DEFAULT 'PENDING',
  `amount` DECIMAL(12,2) NOT NULL,
  `currency` VARCHAR(10) DEFAULT 'TND',
  `paid_at` DATETIME DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `reservation_id` (`reservation_id`),
  KEY `status` (`status`),
  KEY `external_payment_id` (`external_payment_id`),
  CONSTRAINT `payments_ibfk_1` FOREIGN KEY (`reservation_id`) REFERENCES `reservations` (`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: pending_driver_profiles
CREATE TABLE `pending_driver_profiles` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `pending_user_id` BIGINT NOT NULL,
  `verified` TINYINT(1) DEFAULT '0',
  `rating` FLOAT DEFAULT '0',
  `ratings_count` INT DEFAULT '0',
  `bio` TEXT,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `pending_user_id` (`pending_user_id`),
  CONSTRAINT `pending_driver_profiles_ibfk_1` FOREIGN KEY (`pending_user_id`) REFERENCES `pending_users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: pending_users
CREATE TABLE `pending_users` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `cin` VARCHAR(30) DEFAULT NULL,
  `fullname` VARCHAR(150) DEFAULT NULL,
  `email` VARCHAR(150) DEFAULT NULL,
  `phone` VARCHAR(30) DEFAULT NULL,
  `profile_picture` MEDIUMTEXT,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('PASSENGER','DRIVER','ADMIN') NOT NULL DEFAULT 'PASSENGER',
  `mood` ENUM('TALKATIVE','SILENT') DEFAULT 'SILENT',
  `music` ENUM('NO_MUSIC','MUSIC') DEFAULT 'NO_MUSIC',
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: publications
CREATE TABLE `publications` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `driver_id` BIGINT NOT NULL,
  `depart` VARCHAR(255) NOT NULL,
  `depart_lat` DECIMAL(9,6) DEFAULT NULL,
  `depart_lng` DECIMAL(9,6) DEFAULT NULL,
  `arrivee` VARCHAR(255) NOT NULL,
  `arrivee_lat` DECIMAL(9,6) DEFAULT NULL,
  `arrivee_lng` DECIMAL(9,6) DEFAULT NULL,
  `date_depart` DATE NOT NULL,
  `time_depart` TIME NOT NULL,
  `places_total` INT NOT NULL DEFAULT '1',
  `places_available` INT NOT NULL DEFAULT '1',
  `price_per_passenger` DECIMAL(10,2) DEFAULT '0.00',
  `details` TEXT,
  `filters` JSON DEFAULT NULL COMMENT 'Ride preferences and filters',
  `status` ENUM('ACTIVE','CANCELLED','COMPLETED') DEFAULT 'ACTIVE',
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `driver_id` (`driver_id`),
  KEY `date_depart` (`date_depart`),
  KEY `depart` (`depart`(100)),
  KEY `arrivee` (`arrivee`(100)),
  CONSTRAINT `publications_ibfk_1` FOREIGN KEY (`driver_id`) REFERENCES `driver_profiles` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=44 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: reservations
CREATE TABLE `reservations` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `publication_id` BIGINT NOT NULL,
  `passenger_id` BIGINT NOT NULL,
  `seats` INT DEFAULT '1',
  `status` ENUM('PENDING','CONFIRMED','CANCELED','COMPLETED') DEFAULT 'PENDING',
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  `canceled_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_pub_passenger` (`publication_id`,`passenger_id`),
  KEY `passenger_id` (`passenger_id`),
  KEY `status` (`status`),
  KEY `publication_id` (`publication_id`),
  CONSTRAINT `reservations_ibfk_1` FOREIGN KEY (`publication_id`) REFERENCES `publications` (`id`) ON DELETE CASCADE,
  CONSTRAINT `reservations_ibfk_2` FOREIGN KEY (`passenger_id`) REFERENCES `passenger_profiles` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: table_schema
CREATE TABLE `table_schema` (
  `table_name` VARCHAR(255) NOT NULL,
  `analysis` JSON NOT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`table_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: users
CREATE TABLE `users` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `cin` VARCHAR(30) DEFAULT NULL,
  `fullname` VARCHAR(150) DEFAULT NULL,
  `email` VARCHAR(150) DEFAULT NULL,
  `phone` VARCHAR(30) DEFAULT NULL,
  `profile_picture` MEDIUMTEXT,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('PASSENGER','DRIVER','ADMIN') NOT NULL DEFAULT 'PASSENGER',
  `mood` ENUM('TALKATIVE','SILENT') DEFAULT 'SILENT',
  `music` ENUM('NO_MUSIC','MUSIC') DEFAULT 'NO_MUSIC',
  `status` ENUM('ACTIVE','BLOCKED','PENDING') DEFAULT 'PENDING',
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
  `deleted_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `cin` (`cin`),
  UNIQUE KEY `email` (`email`),
  UNIQUE KEY `phone` (`phone`),
  KEY `email_2` (`email`),
  KEY `phone_2` (`phone`)
) ENGINE=InnoDB AUTO_INCREMENT=110 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: vehicles
CREATE TABLE `vehicles` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `driver_id` BIGINT NOT NULL,
  `brand` VARCHAR(80) DEFAULT NULL,
  `model` VARCHAR(80) DEFAULT NULL,
  `plate` VARCHAR(30) NOT NULL,
  `color` VARCHAR(40) DEFAULT NULL,
  `capacity` INT DEFAULT '4',
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `plate` (`plate`),
  KEY `driver_id` (`driver_id`),
  CONSTRAINT `vehicles_ibfk_1` FOREIGN KEY (`driver_id`) REFERENCES `driver_profiles` (`user_id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: verification_codes
CREATE TABLE `verification_codes` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `email` VARCHAR(150) DEFAULT NULL,
  `code` VARCHAR(10) DEFAULT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at` TIMESTAMP NULL DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;


-- Table: notifications
CREATE TABLE `notifications` (
  `id` BIGINT NOT NULL AUTO_INCREMENT,
  `user_id` BIGINT NOT NULL,
  `type` VARCHAR(80) DEFAULT NULL,
  `message` TEXT,
  `meta` JSON DEFAULT NULL,
  `is_read` TINYINT(1) DEFAULT '0',
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`),
  KEY `is_read` (`is_read`),
  CONSTRAINT `notifications_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
