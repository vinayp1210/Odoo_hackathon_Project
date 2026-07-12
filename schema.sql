CREATE DATABASE IF NOT EXISTS assetflow;
USE assetflow;

CREATE TABLE IF NOT EXISTS departments (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  head_id INT,
  parent_id INT,
  status VARCHAR(20) DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS categories (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100),
  email VARCHAR(150) UNIQUE,
  password_hash VARCHAR(255),
  department_id INT,
  role VARCHAR(30) DEFAULT 'Employee',
  status VARCHAR(20) DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS assets (
  id INT AUTO_INCREMENT PRIMARY KEY,
  tag VARCHAR(20) UNIQUE,
  name VARCHAR(150),
  category_id INT,
  serial_number VARCHAR(100),
  acquisition_date DATE,
  acquisition_cost DECIMAL(10,2),
  `condition` VARCHAR(50),
  location VARCHAR(150),
  bookable TINYINT DEFAULT 0,
  status VARCHAR(30) DEFAULT 'Available'
);

CREATE TABLE IF NOT EXISTS allocations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asset_id INT,
  employee_id INT,
  department_id INT,
  allocated_date DATE,
  expected_return DATE,
  actual_return DATE,
  return_notes TEXT,
  status VARCHAR(20) DEFAULT 'Active'
);

CREATE TABLE IF NOT EXISTS transfer_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asset_id INT,
  from_employee_id INT,
  to_employee_id INT,
  reason TEXT,
  status VARCHAR(20) DEFAULT 'Requested'
);

CREATE TABLE IF NOT EXISTS bookings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asset_id INT,
  employee_id INT,
  booking_date DATE,
  start_time TIME,
  end_time TIME,
  status VARCHAR(20) DEFAULT 'Upcoming'
);

CREATE TABLE IF NOT EXISTS maintenance_requests (
  id INT AUTO_INCREMENT PRIMARY KEY,
  asset_id INT,
  issue TEXT,
  priority VARCHAR(20) DEFAULT 'Medium',
  status VARCHAR(30) DEFAULT 'Pending'
);

CREATE TABLE IF NOT EXISTS login_history (
  id INT AUTO_INCREMENT PRIMARY KEY,
  employee_id INT,
  portal VARCHAR(50),
  login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Seed default admin (password: admin123)
INSERT INTO employees (name, email, password_hash, role) VALUES 
('Admin User', 'admin123@gmail.com', SHA2('admin123', 256), 'Admin')