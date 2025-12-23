CREATE DATABASE IF NOT EXISTS membership_db;
USE membership_db;

CREATE TABLE IF NOT EXISTS membership_members (
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  price FLOAT NOT NULL,
  phone VARCHAR(15),
  join_date DATE,
  plan VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS membership_plans (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  validity INT NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  available INT DEFAULT 0
);