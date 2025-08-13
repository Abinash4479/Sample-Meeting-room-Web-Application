
-- MySQL DDL (matches Prisma mappings) + seed data
CREATE TABLE IF NOT EXISTS users (
  user_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  role ENUM('USER','ADMIN') NOT NULL DEFAULT 'USER',
  department VARCHAR(100),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rooms (
  room_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(100) NOT NULL,
  location VARCHAR(150) NOT NULL,
  capacity INT NOT NULL,
  amenities TEXT,
  image_url VARCHAR(255),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS recurrences (
  id BIGINT PRIMARY KEY AUTO_INCREMENT,
  pattern ENUM('DAILY','WEEKLY','MONTHLY') NOT NULL,
  interval INT NOT NULL DEFAULT 1,
  end_date DATETIME NULL
);

CREATE TABLE IF NOT EXISTS bookings (
  booking_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  user_id BIGINT NOT NULL,
  room_id BIGINT NOT NULL,
  title VARCHAR(150) NOT NULL,
  description TEXT NULL,
  start_time DATETIME NOT NULL,
  end_time DATETIME NOT NULL,
  status ENUM('BOOKED','CHECKED_IN','CANCELLED','COMPLETED','NO_SHOW') NOT NULL DEFAULT 'BOOKED',
  recurrence_id BIGINT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_room_time (room_id, start_time, end_time),
  INDEX idx_user_time (user_id, start_time),
  CONSTRAINT fk_book_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE,
  CONSTRAINT fk_book_room FOREIGN KEY (room_id) REFERENCES rooms(room_id) ON DELETE CASCADE,
  CONSTRAINT fk_book_recur FOREIGN KEY (recurrence_id) REFERENCES recurrences(id)
);

CREATE TABLE IF NOT EXISTS check_ins (
  checkin_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  booking_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  checkin_time DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  method ENUM('QR','MANUAL','AUTO') NOT NULL,
  CONSTRAINT fk_checkin_booking FOREIGN KEY (booking_id) REFERENCES bookings(booking_id) ON DELETE CASCADE,
  CONSTRAINT fk_checkin_user FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS analytics_logs (
  log_id BIGINT PRIMARY KEY AUTO_INCREMENT,
  event_type VARCHAR(50) NOT NULL,
  details TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Seed data
INSERT INTO users (name, email, password_hash, role, department) VALUES
('Admin', 'admin@company.com', '$2a$10$M1o4cT2gB5b1uJm0pUdQ7u2QvQnqgQK3c6iQv5bQw5m9l3p0x2D3e', 'ADMIN', 'IT'), -- bcrypt of admin123 (placeholder)
('Alice', 'alice@company.com', '$2a$10$2o4u3L3i8r7a6e5x9c7KQeW1YwqZ2b1G7mK0q1c4L5x6z7v8u9wAa', 'USER', 'Engineering'),
('Bob', 'bob@company.com', '$2a$10$2o4u3L3i8r7a6e5x9c7KQeW1YwqZ2b1G7mK0q1c4L5x6z7v8u9wAa', 'USER', 'Sales');

INSERT INTO rooms (name, location, capacity, amenities, image_url) VALUES
('Orion', 'Block A - 2nd Floor', 6, '["TV","Whiteboard"]', 'https://picsum.photos/seed/orion/640/360'),
('Vega', 'Block B - 1st Floor', 12, '["Projector","Conference Phone"]', 'https://picsum.photos/seed/vega/640/360'),
('Sirius', 'HQ - 5th Floor', 20, '["Projector","Whiteboard","TV"]', 'https://picsum.photos/seed/sirius/640/360');

-- Two sample bookings in the next few hours (adjust times as needed)
SET @now = NOW();
INSERT INTO bookings (user_id, room_id, title, description, start_time, end_time, status)
VALUES
(2, 1, 'Sprint Planning', 'Sprint 34 planning session', DATE_ADD(@now, INTERVAL 1 HOUR), DATE_ADD(@now, INTERVAL 2 HOUR), 'BOOKED'),
(3, 2, 'Client Call', 'Quarterly review with ACME', DATE_ADD(@now, INTERVAL 3 HOUR), DATE_ADD(@now, INTERVAL 4 HOUR), 'BOOKED');

INSERT INTO analytics_logs (event_type, details) VALUES
('BOOKING_CREATED', 'Booking 1 by user 2'),
('BOOKING_CREATED', 'Booking 2 by user 3');
