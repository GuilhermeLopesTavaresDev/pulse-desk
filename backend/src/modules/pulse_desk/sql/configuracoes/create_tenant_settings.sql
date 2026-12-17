INSERT INTO tenant_settings (
  tenant_id,
  brand_name,
  accent_color,
  theme_mode,
  density,
  default_table_configs
)
VALUES ($1, $2, $3, $4, $5, $6::jsonb)
ON CONFLICT (tenant_id) DO NOTHING
RETURNING tenant_id, brand_name, accent_color, theme_mode, density, default_table_configs, updated_at;
