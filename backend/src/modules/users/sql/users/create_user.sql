INSERT INTO users (
  name,
  email,
  password_hash,
  role
)
VALUES ($1, LOWER($2), $3, $4)
RETURNING
  id,
  name,
  email,
  role,
  active,
  created_at,
  updated_at;
