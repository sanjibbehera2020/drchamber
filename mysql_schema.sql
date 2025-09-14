-- Create database
CREATE DATABASE drchamber;
USE drchamber;

-- Products table
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  sku VARCHAR(100) NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  expiration_date DATE,
  lot_no VARCHAR(255)
);

-- Patients table
CREATE TABLE patients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  dob DATE,
  email VARCHAR(255),
  phone VARCHAR(50),
  address VARCHAR(255),
  date_of_entry DATE
);

-- Doctors table
CREATE TABLE doctors (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  speciality VARCHAR(255),
  charges DECIMAL(10,2),
  email VARCHAR(255),
  phone VARCHAR(50)
);

-- Invoices table
CREATE TABLE invoices (
  id INT AUTO_INCREMENT PRIMARY KEY,
  patient_id INT,
  invoice_id_string VARCHAR(255),
  date DATE,
  total DECIMAL(10,2),
  status VARCHAR(50) DEFAULT 'Pending',
  FOREIGN KEY (patient_id) REFERENCES patients(id)
);

-- Product Transactions table
CREATE TABLE product_transaction (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT,
  product_name VARCHAR(255) NOT NULL,
  product_type ENUM('in', 'out') NOT NULL,
  quantity INT NOT NULL,
  notes TEXT,
  date DATE NOT NULL,
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Invoice Items table
CREATE TABLE invoice_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  invoice_id INT NOT NULL,
  product_id INT, -- Can be null if it's a doctor service
  doctor_id INT, -- Can be null if it's a product
  item_name VARCHAR(255) NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  price DECIMAL(10,2) NOT NULL,
  item_type ENUM('medicine', 'doctor_service') NOT NULL,
  FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE SET NULL,
  FOREIGN KEY (doctor_id) REFERENCES doctors(id) ON DELETE SET NULL
);
