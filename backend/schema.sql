-- Detective Game Database Schema
-- Run this SQL in your PostgreSQL database to create all tables

CREATE TABLE IF NOT EXISTS teachers (
  id SERIAL PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  display_name TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS scenarios (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  setting TEXT NOT NULL,
  background_image_url TEXT,
  culprit_character_id INTEGER,
  total_questions_allowed INTEGER NOT NULL DEFAULT 10,
  published BOOLEAN NOT NULL DEFAULT FALSE,
  final_explanation TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS characters (
  id SERIAL PRIMARY KEY,
  scenario_id INTEGER NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT '',
  appearance_description TEXT NOT NULL DEFAULT '',
  backstory TEXT NOT NULL DEFAULT '',
  is_culprit BOOLEAN NOT NULL DEFAULT FALSE,
  sprite_style TEXT NOT NULL DEFAULT 'detective',
  image_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  scenario_id INTEGER NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
  question_text TEXT NOT NULL,
  target_character_id INTEGER,
  is_universal BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS clues (
  id SERIAL PRIMARY KEY,
  scenario_id INTEGER NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
  clue_text TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS answers (
  id SERIAL PRIMARY KEY,
  question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  character_id INTEGER NOT NULL REFERENCES characters(id) ON DELETE CASCADE,
  response_text TEXT NOT NULL,
  reveals_clue BOOLEAN NOT NULL DEFAULT FALSE,
  clue_id INTEGER REFERENCES clues(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sessions (
  id SERIAL PRIMARY KEY,
  scenario_id INTEGER NOT NULL REFERENCES scenarios(id) ON DELETE CASCADE,
  student_name TEXT NOT NULL,
  questions_used INTEGER NOT NULL DEFAULT 0,
  questions_allowed INTEGER NOT NULL,
  clues_discovered INTEGER[] NOT NULL DEFAULT '{}',
  questions_asked JSONB NOT NULL DEFAULT '[]',
  selected_culprit_id INTEGER,
  student_reasoning TEXT,
  is_correct BOOLEAN,
  submitted_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
