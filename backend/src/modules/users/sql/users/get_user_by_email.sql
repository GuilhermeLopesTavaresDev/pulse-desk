SELECT
  id,
  name,
  email,
  password_hash,
  role,
  active,
  created_at,
  updated_at
FROM users
WHERE LOWER(email) = LOWER($1)
LIMIT 1;
