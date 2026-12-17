SELECT
  tenant_id,
  brand_name,
  accent_color,
  theme_mode,
  density,
  default_table_configs,
  updated_at
FROM tenant_settings
WHERE tenant_id = $1
LIMIT 1;
