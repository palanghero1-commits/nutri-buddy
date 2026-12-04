CREATE DATABASE IF NOT EXISTS `nutri_buddy`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `nutri_buddy`;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  password_hash CHAR(64) NOT NULL,
  role ENUM('admin', 'bhw', 'user') NOT NULL DEFAULT 'user',
  designation VARCHAR(120) NULL,
  assigned_area VARCHAR(120) NULL,
  resident_address TEXT NULL,
  contact_number VARCHAR(40) NULL,
  residency_confirmed TINYINT(1) NOT NULL DEFAULT 0,
  verification_status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
  id_document_name VARCHAR(255) NULL,
  id_document_type VARCHAR(100) NULL,
  id_document_data LONGTEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Guardian demographic/contact details live independently from child records.
CREATE TABLE IF NOT EXISTS guardian_profiles (
  id VARCHAR(64) PRIMARY KEY,
  linked_user_email VARCHAR(190) NULL,
  name VARCHAR(150) NOT NULL,
  guardian_type VARCHAR(30) NULL,
  mother_name VARCHAR(150) NULL,
  father_name VARCHAR(150) NULL,
  resident_address TEXT NULL,
  guardian_purok VARCHAR(120) NULL,
  guardian_hacienda VARCHAR(120) NULL,
  guardian_street VARCHAR(160) NULL,
  guardian_barangay VARCHAR(120) NULL,
  guardian_city_municipality VARCHAR(120) NULL,
  guardian_province VARCHAR(120) NULL,
  contact_number VARCHAR(40) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_guardian_email (linked_user_email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS children (
  id VARCHAR(64) PRIMARY KEY,
  guardian_id VARCHAR(64) NULL,
  first_name VARCHAR(100) NOT NULL,
  middle_name VARCHAR(100) NULL,
  last_name VARCHAR(100) NOT NULL,
  name VARCHAR(220) NOT NULL,
  birth_date DATE NOT NULL,
  age INT NOT NULL DEFAULT 0,
  age_display VARCHAR(80) NOT NULL,
  gender ENUM('Male', 'Female') NOT NULL,
  weight DECIMAL(6,2) NOT NULL,
  height DECIMAL(6,2) NOT NULL,
  bmi DECIMAL(5,2) NOT NULL,
  status ENUM('Normal', 'Underweight', 'Overweight', 'Stunted') NOT NULL,
  avatar VARCHAR(12) NOT NULL,
  parent_name VARCHAR(150) NOT NULL,
  guardian_type ENUM('Mother', 'Father', 'Aunt', 'Uncle', 'Grandmother', 'Grandfather') NULL,
  mother_name VARCHAR(150) NOT NULL,
  father_name VARCHAR(150) NOT NULL,
  parent_address TEXT NULL,
  guardian_purok VARCHAR(120) NULL,
  guardian_hacienda VARCHAR(120) NULL,
  guardian_street VARCHAR(160) NULL,
  guardian_barangay VARCHAR(120) NULL,
  guardian_city_municipality VARCHAR(120) NULL,
  guardian_province VARCHAR(120) NULL,
  assigned_area VARCHAR(120) NULL,
  assigned_bhw_name VARCHAR(150) NULL,
  assigned_bhw_email VARCHAR(190) NULL,
  allergies TEXT NULL,
  created_by_email VARCHAR(190) NULL,
  updated_at VARCHAR(10) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_child_guardian_profile FOREIGN KEY (guardian_id) REFERENCES guardian_profiles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS meal_entries (
  id VARCHAR(64) PRIMARY KEY,
  child_id VARCHAR(64) NOT NULL,
  date_value DATE NOT NULL,
  meal_type ENUM('Breakfast', 'Lunch', 'Dinner', 'Snack') NOT NULL,
  foods JSON NOT NULL,
  calories INT NOT NULL,
  protein DECIMAL(6,2) NOT NULL,
  carbs DECIMAL(6,2) NOT NULL,
  fat DECIMAL(6,2) NOT NULL,
  preparation_notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_meal_child (child_id),
  CONSTRAINT fk_meal_child FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS nutrition_records (
  id VARCHAR(64) PRIMARY KEY,
  child_id VARCHAR(64) NOT NULL,
  date_value DATE NOT NULL,
  record_type ENUM('vitamin', 'additional_food') NOT NULL,
  item_name VARCHAR(180) NOT NULL,
  amount DECIMAL(8,2) NOT NULL,
  unit VARCHAR(40) NOT NULL,
  notes TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_nutrition_record_child_date (child_id, date_value),
  CONSTRAINT fk_nutrition_record_child FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS growth_records (
  id INT AUTO_INCREMENT PRIMARY KEY,
  child_id VARCHAR(64) NOT NULL,
  date_value VARCHAR(10) NOT NULL,
  weight DECIMAL(6,2) NOT NULL,
  height DECIMAL(6,2) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_growth_child (child_id),
  CONSTRAINT fk_growth_child FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS nutrition_action_plans (
  child_id VARCHAR(64) PRIMARY KEY,
  severity ENUM('Information', 'Monitor', 'Priority follow-up') NOT NULL,
  summary TEXT NOT NULL,
  recommendations JSON NOT NULL,
  follow_up_date DATE NOT NULL,
  target_summary TEXT NOT NULL,
  bhw_notes TEXT NULL,
  completed_at DATE NULL,
  created_by_email VARCHAR(190) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_action_plan_child FOREIGN KEY (child_id) REFERENCES children(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
