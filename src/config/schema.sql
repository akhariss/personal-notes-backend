-- ====================================================
-- PERSONAL NOTES BACKEND - DATABASE SCHEMA
-- ====================================================
-- PostgreSQL Schema untuk aplikasi catatan pribadi
-- Version: 1.0.0
-- Created: 2026-01-02

-- ====================================================
-- DROP EXISTING OBJECTS (untuk clean install)
-- ====================================================

DROP TABLE IF EXISTS note_tags CASCADE;
DROP TABLE IF EXISTS tags CASCADE;
DROP TABLE IF EXISTS notes CASCADE;
DROP TABLE IF EXISTS users CASCADE;

DROP TRIGGER IF EXISTS update_users_updated_at ON users;
DROP TRIGGER IF EXISTS update_notes_updated_at ON notes;

DROP FUNCTION IF EXISTS update_updated_at_column();

-- ====================================================
-- CREATE FUNCTIONS
-- ====================================================

-- Function untuk auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- ====================================================
-- CREATE TABLES
-- ====================================================

-- Users table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Notes table (dengan soft delete)
CREATE TABLE notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(500) NOT NULL,
    content TEXT,
    is_pinned BOOLEAN DEFAULT FALSE,
    is_archived BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Tags table
CREATE TABLE tags (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_user_tag UNIQUE (user_id, name)
);

-- Note-Tags junction table (many-to-many)
CREATE TABLE note_tags (
    note_id UUID NOT NULL REFERENCES notes(id) ON DELETE CASCADE,
    tag_id UUID NOT NULL REFERENCES tags(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (note_id, tag_id)
);

-- ====================================================
-- CREATE INDEXES
-- ====================================================

-- Users indexes
CREATE INDEX idx_users_email ON users(email);

-- Notes indexes
CREATE INDEX idx_notes_user_id ON notes(user_id);
CREATE INDEX idx_notes_created_at ON notes(created_at DESC);
CREATE INDEX idx_notes_is_pinned ON notes(is_pinned);
CREATE INDEX idx_notes_deleted_at ON notes(deleted_at);

-- Tags indexes
CREATE INDEX idx_tags_user_id ON tags(user_id);
CREATE INDEX idx_tags_name ON tags(name);

-- Note-Tags indexes
CREATE INDEX idx_note_tags_note_id ON note_tags(note_id);
CREATE INDEX idx_note_tags_tag_id ON note_tags(tag_id);

-- Full-text search index untuk notes
CREATE INDEX idx_notes_search ON notes USING gin(to_tsvector('indonesian', title || ' ' || COALESCE(content, '')));

-- ====================================================
-- CREATE TRIGGERS
-- ====================================================

-- Auto-update updated_at untuk users
CREATE TRIGGER update_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Auto-update updated_at untuk notes
CREATE TRIGGER update_notes_updated_at
    BEFORE UPDATE ON notes
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- ====================================================
-- CREATE VIEWS
-- ====================================================

-- View untuk active notes (exclude deleted)
CREATE OR REPLACE VIEW active_notes AS
SELECT 
    n.*,
    u.name as user_name,
    u.email as user_email,
    ARRAY_AGG(t.name) FILTER (WHERE t.name IS NOT NULL) as tags
FROM notes n
JOIN users u ON n.user_id = u.id
LEFT JOIN note_tags nt ON n.id = nt.note_id
LEFT JOIN tags t ON nt.tag_id = t.id
WHERE n.deleted_at IS NULL
GROUP BY n.id, u.name, u.email;

-- ====================================================
-- SAMPLE DATA (Opsional - untuk development)
-- ====================================================

-- Uncomment untuk insert sample data
-- INSERT INTO users (email, password_hash, name) VALUES
-- ('demo@example.com', '$2a$10$xxxxx', 'Demo User');

COMMIT;

-- ====================================================
-- SCHEMA COMPLETE
-- ====================================================
