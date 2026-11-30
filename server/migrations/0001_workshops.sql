CREATE TABLE organizers (
  id INTEGER PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  logo TEXT, -- data:image/png or jpeg
  contact TEXT NOT NULL, -- who answers access, correction and deletion requests
  sponsor TEXT,
  sponsor_logo TEXT
);

-- Every instant is in milliseconds since 1970.
CREATE TABLE events (
  id INTEGER PRIMARY KEY,
  organizer_id INTEGER NOT NULL REFERENCES organizers(id),
  slug TEXT NOT NULL,
  code TEXT NOT NULL UNIQUE,
  kind TEXT NOT NULL CHECK (kind IN ('workshop', 'talk')),
  title_es TEXT NOT NULL,
  title_en TEXT NOT NULL,
  place TEXT NOT NULL,
  starts_at INTEGER NOT NULL,
  minutes INTEGER NOT NULL CHECK (minutes > 0),
  time_zone TEXT NOT NULL DEFAULT 'America/Montevideo',
  capacity INTEGER NOT NULL CHECK (capacity > 0),
  opens_at INTEGER NOT NULL,
  closes_at INTEGER NOT NULL CHECK (closes_at > opens_at),
  retention_days INTEGER NOT NULL CHECK (retention_days > 0),
  UNIQUE (organizer_id, slug)
);

-- The private link's key is only kept as a hash: reading the database does not open certificates.
CREATE TABLE registrations (
  id INTEGER PRIMARY KEY,
  event_id INTEGER NOT NULL REFERENCES events(id),
  token_hash TEXT NOT NULL UNIQUE,
  public_code TEXT NOT NULL UNIQUE,
  number INTEGER NOT NULL,
  name TEXT NOT NULL,
  minor INTEGER NOT NULL CHECK (minor IN (0, 1)),
  guardian INTEGER NOT NULL CHECK (guardian IN (0, 1)),
  consent_version TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'provisional' CHECK (status IN ('provisional', 'verified', 'observed', 'void')),
  reason TEXT, -- why it was voided
  created_at INTEGER NOT NULL,
  UNIQUE (event_id, number),
  CHECK (minor = 0 OR guardian = 1)
);

CREATE TABLE gifts (
  id INTEGER PRIMARY KEY,
  organizer_id INTEGER NOT NULL REFERENCES organizers(id),
  slug TEXT NOT NULL,
  event_id INTEGER REFERENCES events(id), -- empty: any of the organizer's events
  kind TEXT NOT NULL CHECK (kind IN ('badge', 'sticker', 'wallpaper', 'stl', 'guide', 'challenge', 'github')),
  title_es TEXT NOT NULL,
  title_en TEXT NOT NULL,
  author TEXT NOT NULL CHECK (author <> ''),
  license TEXT NOT NULL CHECK (license <> ''),
  at TEXT NOT NULL CHECK (at IN ('claim', 'verified', 'events')),
  needed INTEGER NOT NULL DEFAULT 0, -- verified events, when at = 'events'
  collectible INTEGER NOT NULL DEFAULT 0,
  file TEXT,
  url TEXT,
  UNIQUE (organizer_id, slug),
  CHECK (file IS NOT NULL OR url IS NOT NULL)
);

CREATE TABLE rate_limits (
  key TEXT PRIMARY KEY,
  hits INTEGER NOT NULL,
  expires_at INTEGER NOT NULL
);
