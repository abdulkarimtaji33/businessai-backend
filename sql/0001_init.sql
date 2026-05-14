CREATE DATABASE IF NOT EXISTS business_idea_generator
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE business_idea_generator;

CREATE TABLE IF NOT EXISTS _migrations (
  id         VARCHAR(64) PRIMARY KEY,
  applied_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS sessions (
  id         CHAR(36)     NOT NULL DEFAULT (UUID()),
  created_at DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  last_seen  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  user_agent VARCHAR(512),
  ip_hash    CHAR(64),
  PRIMARY KEY (id),
  INDEX idx_last_seen (last_seen)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ideas (
  id                CHAR(36)     NOT NULL DEFAULT (UUID()),
  session_id        CHAR(36),
  parent_id         CHAR(36)     NULL,
  created_at        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  title             VARCHAR(255) NOT NULL,
  tagline           VARCHAR(512),
  slug              VARCHAR(255),
  share_token       CHAR(32),
  is_public         TINYINT(1)   NOT NULL DEFAULT 0,

  industry          VARCHAR(64),
  business_type     VARCHAR(64),
  investment_level  VARCHAR(32),
  feasibility_score TINYINT,

  filters           JSON         NOT NULL,
  report            JSON         NOT NULL,
  logo_url          VARCHAR(512),

  status            ENUM('generating','complete','error') NOT NULL DEFAULT 'generating',
  error_message     TEXT,

  is_saved          TINYINT(1)   NOT NULL DEFAULT 0,
  saved_at          DATETIME,
  user_rating       TINYINT,
  user_notes        TEXT,

  model_used        VARCHAR(64),
  prompt_tokens     INT,
  completion_tokens INT,
  cost_usd          DECIMAL(10,4),

  PRIMARY KEY (id),
  INDEX idx_session (session_id),
  INDEX idx_parent (parent_id),
  INDEX idx_created_at (created_at),
  INDEX idx_is_saved (is_saved),
  INDEX idx_industry (industry),
  INDEX idx_share_token (share_token),
  FULLTEXT INDEX ft_title_tagline (title, tagline)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS tags (
  id    INT AUTO_INCREMENT PRIMARY KEY,
  name  VARCHAR(64) NOT NULL UNIQUE,
  color VARCHAR(16)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS idea_tags (
  idea_id CHAR(36) NOT NULL,
  tag_id  INT      NOT NULL,
  PRIMARY KEY (idea_id, tag_id),
  FOREIGN KEY (idea_id) REFERENCES ideas(id) ON DELETE CASCADE,
  FOREIGN KEY (tag_id)  REFERENCES tags(id)  ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS idea_messages (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  idea_id    CHAR(36)  NOT NULL,
  role       ENUM('user','assistant') NOT NULL,
  content    TEXT      NOT NULL,
  created_at DATETIME  NOT NULL DEFAULT CURRENT_TIMESTAMP,
  tokens     INT,
  FOREIGN KEY (idea_id) REFERENCES ideas(id) ON DELETE CASCADE,
  INDEX idx_idea (idea_id, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS idea_section_history (
  id             BIGINT AUTO_INCREMENT PRIMARY KEY,
  idea_id        CHAR(36) NOT NULL,
  section_key    VARCHAR(64) NOT NULL,
  previous_value JSON,
  new_value      JSON,
  reason         TEXT,
  created_at     DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (idea_id) REFERENCES ideas(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS filter_presets (
  id         INT AUTO_INCREMENT PRIMARY KEY,
  session_id CHAR(36),
  name       VARCHAR(128) NOT NULL,
  filters    JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS generation_log (
  id         BIGINT AUTO_INCREMENT PRIMARY KEY,
  session_id CHAR(36),
  ip_hash    CHAR(64),
  idea_id    CHAR(36),
  cost_usd   DECIMAL(10,4),
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_session_time (session_id, created_at),
  INDEX idx_ip_time (ip_hash, created_at)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS comparisons (
  id         CHAR(36) PRIMARY KEY DEFAULT (UUID()),
  session_id CHAR(36),
  name       VARCHAR(255),
  idea_ids   JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;
