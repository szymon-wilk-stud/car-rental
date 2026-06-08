CREATE TABLE IF NOT EXISTS cars (
    id UUID PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    license_plate TEXT NOT NULL UNIQUE,
    make TEXT NOT NULL,
    model TEXT NOT NULL,
    gearbox TEXT NOT NULL,
    seats INT8 NOT NULL,
    fuel_type TEXT NOT NULL,
    price INT8 NOT NULL,
    image_url TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    is_admin BOOL NOT NULL,
    first_name TEXT NOT NULL,
    last_name TEXT NOT NULL,
    date_of_birth TIMESTAMPTZ NOT NULL,
    driving_license BOOL NOT NULL
);

CREATE TABLE IF NOT EXISTS reservations (
    id UUID PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    car_id UUID REFERENCES cars(id),
    user_id UUID REFERENCES users(id),
    start_timestamp TIMESTAMPTZ NOT NULL,
    end_timestamp TIMESTAMPTZ NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('Pending', 'In progress', 'Completed', 'Canceled')),
    total_price INT8 NOT NULL
);