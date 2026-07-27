-- Restaurant Order Management System - Database Schema

CREATE DATABASE IF NOT EXISTS restaurant_db;
USE restaurant_db;

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS dishes (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  category VARCHAR(50) NOT NULL,
  image_url VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  status ENUM('Pending', 'In Progress', 'Completed') DEFAULT 'Pending',
  total DECIMAL(10,2) NOT NULL DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  dish_id INT NOT NULL,
  quantity INT NOT NULL DEFAULT 1,
  unit_price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (dish_id) REFERENCES dishes(id)
);

CREATE TABLE IF NOT EXISTS reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  customer_name VARCHAR(100) NOT NULL,
  phone VARCHAR(30) NOT NULL,
  party_size INT NOT NULL DEFAULT 2,
  reservation_date DATE NOT NULL,
  reservation_time TIME NOT NULL,
  notes VARCHAR(255),
  status ENUM('Pending', 'Confirmed', 'Cancelled') DEFAULT 'Pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Sample data (optional, for testing)
INSERT INTO dishes (name, description, price, category, image_url) VALUES
('Margherita Pizza', 'Classic tomato, mozzarella, and fresh basil on a hand-stretched crust', 12.50, 'Pizza', NULL),
('Grilled Chicken with Charred Pepper', 'Herb-marinated chicken breast, grilled peppers, balsamic glaze, and fresh cilantro', 16.50, 'Main', 'images/grilled-chicken-pepper.jpg'),
('Pan-Seared Steak & Mash', 'Rosemary and garlic butter steak, finished with a side of creamy mashed potatoes', 22.00, 'Main', 'images/steak-mash.jpg'),
('Classic Burger & Fries', 'Smash patty, pickles, red onion, melted cheese, served with hand-cut fries', 15.00, 'Main', 'images/classic-burger.jpg'),
('Grilled Salmon & Asparagus', 'Pan-grilled salmon fillet with charred asparagus and a squeeze of lemon', 19.50, 'Main', 'images/grilled-salmon.jpg'),
('Buffalo Chicken Wings', 'Crispy fried wings tossed in a tangy house sauce, served with celery and carrot', 11.00, 'Sides', 'images/chicken-wings.jpg'),
('Wings Platter', 'A generous sharing plate of our signature wings with ranch and hot sauce', 14.50, 'Sides', 'images/wings-platter.jpg'),
('Caesar Salad', 'Crisp romaine, shaved parmesan, herb croutons, classic Caesar dressing', 9.50, 'Sides', 'images/caesar-salad.jpg'),
('Caesar Salad with Garlic Bread', 'Our Caesar salad paired with warm, cheesy garlic bread on the side', 11.50, 'Sides', 'images/caesar-salad-bread.jpg'),
('Tiramisu', 'Homemade Italian dessert with espresso-soaked ladyfingers and mascarpone', 6.50, 'Dessert', 'images/tiramisu-rustic.webp'),
('Chocolate Lava Cake', 'Warm chocolate cake with a molten center, vanilla ice cream, and berries', 8.00, 'Dessert', 'images/chocolate-lava-cake.jpg'),
('Vanilla Ice Cream & Chocolate Sauce', 'Two scoops of vanilla ice cream with warm chocolate sauce poured tableside', 6.00, 'Dessert', 'images/vanilla-ice-cream.jpg'),
('Iced Coffee', 'Chilled house-brewed coffee over ice, served with milk on the side', 4.50, 'Drinks', 'images/iced-coffee.jpg'),
('Virgin Mojito', 'Fresh mint, lime, and soda water — all the flavor, none of the alcohol', 5.00, 'Drinks', 'images/virgin-mojito.jpg'),
('Strawberry Milkshake', 'Creamy strawberry milkshake topped with whipped cream and a fresh strawberry', 5.50, 'Drinks', 'images/strawberry-milkshake.jpg');
