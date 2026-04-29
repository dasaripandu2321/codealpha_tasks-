export const CREATE_TABLES = `
  CREATE TABLE IF NOT EXISTS users (
    id          TEXT PRIMARY KEY,
    name        TEXT NOT NULL,
    email       TEXT NOT NULL,
    weight_kg   REAL,
    height_cm   REAL,
    dob         TEXT,
    created_at  INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS activities (
    id            TEXT PRIMARY KEY,
    user_id       TEXT NOT NULL,
    source        TEXT NOT NULL,
    activity_type TEXT NOT NULL,
    met_value     REAL NOT NULL,
    duration_min  REAL NOT NULL,
    calories_kcal REAL NOT NULL,
    recorded_at   INTEGER NOT NULL,
    synced        INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS health_metrics (
    id          TEXT PRIMARY KEY,
    user_id     TEXT NOT NULL,
    date        TEXT NOT NULL,
    weight_kg   REAL,
    bmi         REAL,
    water_ml    INTEGER DEFAULT 0,
    steps       INTEGER DEFAULT 0,
    heart_rate  INTEGER,
    source      TEXT,
    synced      INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS sleep_sessions (
    id           TEXT PRIMARY KEY,
    user_id      TEXT NOT NULL,
    start_time   INTEGER NOT NULL,
    end_time     INTEGER NOT NULL,
    duration_min REAL NOT NULL,
    quality      TEXT,
    source       TEXT,
    synced       INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS goals (
    id                TEXT PRIMARY KEY,
    user_id           TEXT NOT NULL,
    date              TEXT NOT NULL,
    steps_target      INTEGER DEFAULT 10000,
    calories_target   REAL DEFAULT 500,
    water_target_ml   INTEGER DEFAULT 2500,
    sleep_target_min  INTEGER DEFAULT 480
  );
`;
