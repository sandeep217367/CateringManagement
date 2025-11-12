-- Catering Management System Database
CREATE DATABASE IF NOT EXISTS catering_system;
USE catering_system;

-- Users Table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    is_blocked TINYINT(1) DEFAULT 0,
    is_deleted TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Admin Table
CREATE TABLE admin (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Menu Table
CREATE TABLE menu (
    id INT AUTO_INCREMENT PRIMARY KEY,
    item_name VARCHAR(100) NOT NULL,
    category ENUM('Veg', 'Non-Veg', 'Drinks', 'Desserts', 'Packages') NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    description TEXT,
    is_available BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Bookings Table
CREATE TABLE bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    menu_selected TEXT NOT NULL,
    guests INT NOT NULL,
    event_date DATE NOT NULL,
    event_time TIME NOT NULL,
    venue TEXT NOT NULL,
    total_cost DECIMAL(10,2) NOT NULL,
    status ENUM('Pending', 'Approved', 'Cancelled', 'Completed') DEFAULT 'Pending',
    booking_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Inquiries Table
CREATE TABLE inquiries (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    phone VARCHAR(20),
    message TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

-- Insert default admin
INSERT INTO admin (username, password) VALUES ('admin', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi');
-- Default password is 'password' (hashed)

-- Insert sample menu items
INSERT INTO menu (item_name, category, price, description) VALUES
-- Veg Items
('Paneer Butter Masala', 'Veg', 250.00, 'Creamy tomato-based curry with soft paneer'),
('Dal Makhani', 'Veg', 200.00, 'Rich black lentils cooked with butter and cream'),
('Aloo Gobi', 'Veg', 180.00, 'Spiced potatoes and cauliflower curry'),
('Rajma Chawal', 'Veg', 220.00, 'Red kidney beans curry with steamed rice'),
('Chana Masala', 'Veg', 190.00, 'Spiced chickpeas in tomato gravy'),

-- Non-Veg Items
('Butter Chicken', 'Non-Veg', 350.00, 'Creamy tomato curry with tender chicken'),
('Biryani (Chicken)', 'Non-Veg', 300.00, 'Fragrant basmati rice with spiced chicken'),
('Fish Curry', 'Non-Veg', 280.00, 'Traditional fish curry with coconut milk'),
('Mutton Rogan Josh', 'Non-Veg', 400.00, 'Rich mutton curry in aromatic spices'),
('Chicken Tikka', 'Non-Veg', 320.00, 'Marinated chicken grilled to perfection'),

-- Drinks
('Mango Lassi', 'Drinks', 80.00, 'Refreshing yogurt drink with mango'),
('Fresh Lime Soda', 'Drinks', 60.00, 'Sparkling lime drink'),
('Masala Chai', 'Drinks', 40.00, 'Spiced Indian tea'),
('Fresh Fruit Juice', 'Drinks', 100.00, 'Seasonal fresh fruit juice'),
('Coca Cola/Pepsi', 'Drinks', 50.00, 'Soft drinks'),

-- Desserts
('Gulab Jamun', 'Desserts', 120.00, 'Sweet milk dumplings in rose syrup'),
('Ras Malai', 'Desserts', 140.00, 'Soft cottage cheese in sweetened milk'),
('Ice Cream', 'Desserts', 100.00, 'Vanilla, chocolate, or strawberry'),
('Kheer', 'Desserts', 110.00, 'Traditional rice pudding'),
('Jalebi', 'Desserts', 130.00, 'Crispy sweet spirals'),

-- Packages
('Basic Package (50 guests)', 'Packages', 15000.00, 'Includes 3 veg dishes, 2 non-veg, rice, bread, 2 drinks, 1 dessert'),
('Standard Package (100 guests)', 'Packages', 28000.00, 'Includes 4 veg dishes, 3 non-veg, rice, bread, 3 drinks, 2 desserts'),
('Premium Package (150 guests)', 'Packages', 40000.00, 'Includes 5 veg dishes, 4 non-veg, rice, bread, 4 drinks, 3 desserts'),
('Luxury Package (200+ guests)', 'Packages', 55000.00, 'Includes 6 veg dishes, 5 non-veg, rice, bread, 5 drinks, 4 desserts');

-- Migration notes: If your database already exists, run the following ALTER statements to add the new columns:
-- ALTER TABLE users ADD COLUMN is_blocked TINYINT(1) DEFAULT 0 AFTER phone;
-- ALTER TABLE users ADD COLUMN is_deleted TINYINT(1) DEFAULT 0 AFTER is_blocked;
