-- Add OAuth2 and refresh token support
-- Add OAuth2 fields to users table
-- Add OAuth2 fields to users table if users exists
DO $$
BEGIN
    IF to_regclass('public.users') IS NOT NULL THEN
        ALTER TABLE users ADD COLUMN IF NOT EXISTS provider VARCHAR(20) DEFAULT 'LOCAL';
        ALTER TABLE users ADD COLUMN IF NOT EXISTS provider_id VARCHAR(255);
        ALTER TABLE users ADD COLUMN IF NOT EXISTS profile_picture VARCHAR(500);
        
        CREATE INDEX IF NOT EXISTS idx_users_provider ON users(provider);
        CREATE INDEX IF NOT EXISTS idx_users_provider_id ON users(provider_id);
        
        COMMENT ON COLUMN users.provider IS 'Authentication provider: LOCAL, GOOGLE, etc.';
        COMMENT ON COLUMN users.provider_id IS 'Unique identifier from OAuth2 provider';
        COMMENT ON COLUMN users.profile_picture IS 'URL to user profile picture';
    END IF;
END $$;

-- Create refresh_tokens table
CREATE TABLE IF NOT EXISTS refresh_tokens (
    id BIGSERIAL PRIMARY KEY,
    token VARCHAR(255) NOT NULL UNIQUE,
    user_id BIGINT NOT NULL,
    expiry_date TIMESTAMP NOT NULL,
    revoked BOOLEAN DEFAULT FALSE,
    token_type VARCHAR(20) DEFAULT 'BEARER',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Add foreign key constraint if users table exists
DO $$
BEGIN
    IF to_regclass('public.users') IS NOT NULL AND NOT EXISTS (
        SELECT 1 FROM information_schema.table_constraints 
        WHERE constraint_name = 'fk_refresh_tokens_user'
    ) THEN
        ALTER TABLE refresh_tokens ADD CONSTRAINT fk_refresh_tokens_user 
            FOREIGN KEY (user_id) REFERENCES users(user_id) ON DELETE CASCADE;
    END IF;
END $$;

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_token ON refresh_tokens(token);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_user_id ON refresh_tokens(user_id);
CREATE INDEX IF NOT EXISTS idx_refresh_tokens_expiry_date ON refresh_tokens(expiry_date);

COMMENT ON TABLE refresh_tokens IS 'Store refresh tokens for JWT refresh mechanism';
