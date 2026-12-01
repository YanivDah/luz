-- Demo data for local development and testing.

INSERT INTO businesses (name, slug, timezone)
VALUES ('Luz Demo Barbershop', 'luz-demo-barbershop', 'Asia/Jerusalem')
ON CONFLICT (slug) DO NOTHING;

-- Demo services.

INSERT INTO services (business_id, name, duration_minutes, price)
SELECT b.id, s.name, s.duration_minutes, s.price
FROM businesses b
CROSS JOIN (
    VALUES
        ('Haircut', 30, 80),
        ('Haircut + Beard', 45, 110),
        ('Long Haircut', 60, 140)
) AS s(name, duration_minutes, price)
WHERE b.slug = 'luz-demo-barbershop'
AND NOT EXISTS (
    SELECT 1
    FROM services existing
    WHERE existing.business_id = b.id
    AND existing.name = s.name
);

-- Demo business hours.

INSERT INTO business_hours (business_id, day_of_week, open_time, close_time)
SELECT b.id, h.day_of_week, h.open_time, h.close_time
FROM businesses b
CROSS JOIN (
    VALUES
        (7, TIME '09:00', TIME '18:00'),
        (1, TIME '09:00', TIME '18:00'),
        (2, TIME '09:00', TIME '18:00'),
        (3, TIME '09:00', TIME '18:00'),
        (4, TIME '09:00', TIME '18:00'),
        (5, TIME '09:00', TIME '14:00')
) AS h(day_of_week, open_time, close_time)
WHERE b.slug = 'luz-demo-barbershop'
AND NOT EXISTS (
    SELECT 1
    FROM business_hours existing
    WHERE existing.business_id = b.id
    AND existing.day_of_week = h.day_of_week
);

-- Demo business owner.

INSERT INTO business_owners (business_id, email, password_hash, name)
SELECT b.id, 'demo@luz.example', '$2a$10$oOJwdOHdTwrkLH/3ndLS/uKUD1rfHhWUwDu8rSNxOmMz6p32AZbeK', 'Demo Owner'
FROM businesses b
WHERE b.slug = 'luz-demo-barbershop'
ON CONFLICT (business_id) DO NOTHING;