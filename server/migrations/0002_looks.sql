-- How each event's certificate and badge look (src/lib/art in the site).
ALTER TABLE events ADD COLUMN theme TEXT NOT NULL DEFAULT 'rose';
ALTER TABLE events ADD COLUMN icon TEXT NOT NULL DEFAULT 'box';
