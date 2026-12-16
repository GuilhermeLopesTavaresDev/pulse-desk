SELECT
  id,
  name,
  email,
  role,
  active,
  created_at,
  updated_at
FROM users
WHERE id = $1
LIMIT 1;
