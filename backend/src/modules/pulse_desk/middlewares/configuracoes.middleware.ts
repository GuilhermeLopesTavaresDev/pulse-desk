import {
  tableKeyParamsSchema,
  updateTableConfigSchema,
  updateThemeSchema,
} from '../schemas/configuracoes.schema';
import { validateRequest } from './validate.middleware';

export const validateUpdateTheme = validateRequest({ body: updateThemeSchema });
export const validateUpdateTableConfig = validateRequest({
  params: tableKeyParamsSchema,
  body: updateTableConfigSchema,
});
export const validateTableKeyParams = validateRequest({
  params: tableKeyParamsSchema,
});
