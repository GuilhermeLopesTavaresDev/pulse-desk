UPDATE tenant_settings
SET
  default_table_configs = jsonb_set(
    COALESCE(default_table_configs, '{}'::jsonb),
    ARRAY[$2::text],
    $3::jsonb,
    TRUE
  ),
  updated_at = NOW()
WHERE tenant_id = $1
RETURNING tenant_id, brand_name, accent_color, theme_mode, density, default_table_configs, updated_at;
