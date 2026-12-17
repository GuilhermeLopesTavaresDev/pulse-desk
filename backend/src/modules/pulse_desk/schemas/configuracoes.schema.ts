import { z } from 'zod';

export const TABLE_KEYS = ['chamados', 'funcionarios', 'filas'] as const;
export type TableKey = (typeof TABLE_KEYS)[number];

export const tableKeyParamsSchema = z.object({
  tableKey: z.enum(TABLE_KEYS),
});

export const updateThemeSchema = z
  .object({
    brand_name: z.string().trim().min(2).max(120).optional(),
    accent_color: z
      .string()
      .trim()
      .regex(/^#[0-9A-Fa-f]{6}$/, 'Cor de destaque deve ser um hexadecimal válido (ex: #3B82F6).')
      .optional(),
    theme_mode: z.enum(['dark', 'light']).optional(),
    density: z.enum(['comfortable', 'compact']).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Informe ao menos um campo de tema para atualização.',
  });

export const tableColumnConfigSchema = z.object({
  key: z.string().trim().min(1).max(60),
  visible: z.boolean(),
  order: z.number().int().min(0).max(100),
});

export const updateTableConfigSchema = z.object({
  scope: z.enum(['user', 'tenant']).default('user'),
  columns: z.array(tableColumnConfigSchema).min(1).max(50),
  density: z.enum(['comfortable', 'compact']).optional(),
});

export type UpdateThemeInput = z.infer<typeof updateThemeSchema>;
export type TableColumnConfig = z.infer<typeof tableColumnConfigSchema>;
export type UpdateTableConfigInput = z.infer<typeof updateTableConfigSchema>;
