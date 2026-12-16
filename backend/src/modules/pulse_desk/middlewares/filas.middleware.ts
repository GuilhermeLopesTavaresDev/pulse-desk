import { validateRequest } from './validate.middleware';
import {
  createFilaSchema,
  filaIdParamsSchema,
  updateFilaSchema,
} from '../schemas/filas.schema';

export const validateFilaId = validateRequest({ params: filaIdParamsSchema });
export const validateCreateFila = validateRequest({ body: createFilaSchema });
export const validateUpdateFila = validateRequest({
  params: filaIdParamsSchema,
  body: updateFilaSchema,
});
