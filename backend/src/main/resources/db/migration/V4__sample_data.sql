WITH new_cars AS (
INSERT INTO cars (license_plate, make, model, gearbox, seats, fuel_type, price, image_url)
VALUES
  ('WX-12345', 'BMW', 'X5', 'Auto', 5, 'Diesel', 400, 'https://images.unsplash.com/photo-1609184166822-bd1f1b991a06?auto=format&fit=crop&w=800&q=80'),
  ('GD-54321', 'Audi', 'A4', 'Manual', 5, 'Petrol', 250, 'https://images.unsplash.com/photo-1597007030739-6d2e7172ee5b?auto=format&fit=crop&w=800&q=80')
  RETURNING id, price
  ),
  new_users AS (
-- user login:
-- email: user_test@example.com
-- password: user_test   (musiałem zmienic bo nie wiem jakie było!)
INSERT INTO users (email, password, is_admin, first_name, last_name, date_of_birth, driving_license)
VALUES
  ('admin_test@example.com', '$2a$10$7QJ9YqRzQ6Rz6XG2Z8wF8eQ6ZK3QqGz2FJjv0pQdJvYyYk2r2K5pW', true, 'Admin', 'Testowy', '1990-01-01', true),
  ('user_test@example.com', '$2a$12$wmE4UY4g/ReRWZcEUveMZOKZTlBMYHrPS1jgu4Phq1nzrFXvdO/6u', false, 'User', 'Testowy', '1995-05-05', true)
  RETURNING id, is_admin
  ),
  normal_user AS (
SELECT id
FROM new_users
WHERE is_admin = false
  LIMIT 1
  ),
  numbered_cars AS (
SELECT
  id,
  price,
  ROW_NUMBER() OVER (ORDER BY id) AS rn
FROM new_cars
  )
INSERT INTO reservations (car_id, user_id, start_timestamp, end_timestamp, status, total_price)
SELECT
  c.id,
  u.id,
  CASE
    WHEN c.rn = 1 THEN NOW() + INTERVAL '1 day'
  WHEN c.rn = 2 THEN NOW() + INTERVAL '4 days'
END AS start_timestamp,
    CASE
        WHEN c.rn = 1 THEN NOW() + INTERVAL '3 days'
        WHEN c.rn = 2 THEN NOW() + INTERVAL '6 days'
END AS end_timestamp,
    'PENDING',
    c.price * 2
FROM numbered_cars c
CROSS JOIN normal_user u;
