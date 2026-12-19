-- CampusEats schema. Safe to run many times (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS users (
  id            INT AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100)  NOT NULL,
  roll_number   VARCHAR(30)   NOT NULL,
  email         VARCHAR(150)  NOT NULL UNIQUE,
  password_hash VARCHAR(100)  NOT NULL,
  role          ENUM('student','admin') NOT NULL DEFAULT 'student',
  created_at    TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS menu_items (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  name       VARCHAR(100) NOT NULL,
  category   VARCHAR(50)  NOT NULL,
  price_pkr  INT UNSIGNED NOT NULL,
  image_url  VARCHAR(255) NOT NULL DEFAULT '/images/placeholder.svg',
  available  TINYINT(1)   NOT NULL DEFAULT 1
);

-- AUTO_INCREMENT=1001 so the first order number is CE-1001
CREATE TABLE IF NOT EXISTS orders (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  user_id     INT NOT NULL,
  total_pkr   INT UNSIGNED NOT NULL,
  pickup_time TIME NOT NULL,
  status      ENUM('Pending','Preparing','Ready','Collected') NOT NULL DEFAULT 'Pending',
  created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
) AUTO_INCREMENT=1001;

-- name and price are copied here, so old orders stay correct
-- even if the menu item is later edited or deleted.
CREATE TABLE IF NOT EXISTS order_items (
  id           INT AUTO_INCREMENT PRIMARY KEY,
  order_id     INT NOT NULL,
  menu_item_id INT NULL,
  name         VARCHAR(100) NOT NULL,
  price_pkr    INT UNSIGNED NOT NULL,
  quantity     INT UNSIGNED NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
  FOREIGN KEY (menu_item_id) REFERENCES menu_items(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  email      VARCHAR(150) NOT NULL UNIQUE,
  created_at TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);
