-- Drop social media tables
USE recruitment_db;

DROP TABLE IF EXISTS post_comments;
DROP TABLE IF EXISTS post_likes;
DROP TABLE IF EXISTS posts;

-- Remove social columns from users
ALTER TABLE users 
  DROP COLUMN IF EXISTS bio,
  DROP COLUMN IF EXISTS avatar,
  DROP COLUMN IF EXISTS cover_photo;
