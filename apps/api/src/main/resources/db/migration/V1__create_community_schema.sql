CREATE TABLE IF NOT EXISTS users (
	id VARCHAR(36) NOT NULL,
	name VARCHAR(255) NOT NULL,
	email VARCHAR(255) NOT NULL,
	normalized_email VARCHAR(255) NOT NULL,
	password_hash VARCHAR(255) NOT NULL,
	CONSTRAINT pk_users PRIMARY KEY (id)
);

CREATE UNIQUE INDEX IF NOT EXISTS uk_users_normalized_email ON users (normalized_email);

CREATE TABLE posts (
	id VARCHAR(36) NOT NULL,
	title VARCHAR(160) NOT NULL,
	summary VARCHAR(300) NOT NULL,
	content TEXT NOT NULL,
	thumbnail_url VARCHAR(2048),
	author_id VARCHAR(36) NOT NULL,
	created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT pk_posts PRIMARY KEY (id),
	CONSTRAINT fk_posts_author FOREIGN KEY (author_id) REFERENCES users (id) ON DELETE RESTRICT
);

CREATE INDEX idx_posts_created_at ON posts (created_at DESC);
CREATE INDEX idx_posts_author_id ON posts (author_id);

CREATE TABLE post_tags (
	post_id VARCHAR(36) NOT NULL,
	tag VARCHAR(50) NOT NULL,
	CONSTRAINT pk_post_tags PRIMARY KEY (post_id, tag),
	CONSTRAINT fk_post_tags_post FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE
);

CREATE INDEX idx_post_tags_tag ON post_tags (tag);

CREATE TABLE post_likes (
	id VARCHAR(36) NOT NULL,
	post_id VARCHAR(36) NOT NULL,
	user_id VARCHAR(36) NOT NULL,
	created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT pk_post_likes PRIMARY KEY (id),
	CONSTRAINT uk_post_likes_post_user UNIQUE (post_id, user_id),
	CONSTRAINT fk_post_likes_post FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE,
	CONSTRAINT fk_post_likes_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
);

CREATE INDEX idx_post_likes_user_id ON post_likes (user_id);

CREATE TABLE comments (
	id VARCHAR(36) NOT NULL,
	post_id VARCHAR(36) NOT NULL,
	author_id VARCHAR(36) NOT NULL,
	content TEXT NOT NULL,
	created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
	CONSTRAINT pk_comments PRIMARY KEY (id),
	CONSTRAINT ck_comments_content_length CHECK (char_length(btrim(content)) BETWEEN 1 AND 2000),
	CONSTRAINT fk_comments_post FOREIGN KEY (post_id) REFERENCES posts (id) ON DELETE CASCADE,
	CONSTRAINT fk_comments_author FOREIGN KEY (author_id) REFERENCES users (id) ON DELETE RESTRICT
);

CREATE INDEX idx_comments_post_created_at ON comments (post_id, created_at);
CREATE INDEX idx_comments_author_id ON comments (author_id);