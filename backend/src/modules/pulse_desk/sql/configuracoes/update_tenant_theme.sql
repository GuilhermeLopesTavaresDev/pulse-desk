UPDATE tenant_settings
SET
  brand_name = COALESCE($2, brand_name),
  accent_color = COALESCE($3, accent_color),
  theme_mode = COALESCE($4, theme_mode),
  density = COALESCE($5, density),
  updated_at = NOW()
WHERE tenant_id = $1
RETURNING tenant_id, brand_name, accent_color, theme_mode, density, default_table_configs, updated_at;
