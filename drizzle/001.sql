CREATE TABLE events(
 slug text PRIMARY KEY,
 request_key text UNIQUE NOT NULL,
 owner_hash text NOT NULL,
 title text NOT NULL,
 organizer text NOT NULL,
 description text NOT NULL,
 theme text NOT NULL CHECK(theme in ('winter','eid','birthday','love','classic')),
 event_date date,
 budget numeric(10,2) CHECK (budget > 0),
 currency text NOT NULL,
 closed boolean NOT NULL DEFAULT false,
 created_at timestamptz NOT NULL DEFAULT now(),
 expires_at timestamptz NOT NULL DEFAULT now()+interval '90 days'
);
CREATE INDEX event_expiry ON events(expires_at);
CREATE TABLE participants(
 event text NOT NULL REFERENCES events ON DELETE CASCADE,
 id uuid NOT NULL,
 name text NOT NULL,
 normalized text NOT NULL,
 digest text NOT NULL,
 ciphertext text NOT NULL,
 revealed_at timestamptz,
 completed_at timestamptz,
 PRIMARY KEY(event,id), UNIQUE(event,normalized), UNIQUE(event,digest)
);
CREATE TABLE assignments(
 event text NOT NULL REFERENCES events ON DELETE CASCADE,
 giver uuid NOT NULL,
 recipient uuid NOT NULL,
 CHECK(giver<>recipient), PRIMARY KEY(event,giver), UNIQUE(event,recipient),
 FOREIGN KEY(event,giver) REFERENCES participants ON DELETE CASCADE,
 FOREIGN KEY(event,recipient) REFERENCES participants ON DELETE CASCADE
);
CREATE TABLE sessions(
 token text PRIMARY KEY,
 event text NOT NULL REFERENCES events ON DELETE CASCADE,
 participant uuid,
 expires_at timestamptz NOT NULL,
 FOREIGN KEY(event,participant) REFERENCES participants ON DELETE CASCADE
);
CREATE INDEX session_expiry ON sessions(expires_at);
CREATE INDEX session_event ON sessions(event);
CREATE TABLE limits(
 key text PRIMARY KEY,
 hits int NOT NULL,
 expires_at timestamptz NOT NULL,
 blocked_until timestamptz NOT NULL DEFAULT '-infinity'
);
CREATE INDEX limit_expiry ON limits(expires_at);
