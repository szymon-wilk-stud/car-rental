CREATE TABLE IF NOT EXISTS tickets (
    id UUID PRIMARY KEY NOT NULL DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id),
    reservation_id UUID REFERENCES reservations(id),
    category TEXT NOT NULL,
    description TEXT NOT NULL,
    email TEXT,
    phone_number TEXT
);
