import {
  createPerfilSchema,
  perfilIdParamsSchema,
  updatePerfilSchema,
} from '../schemas/perfis.schema';
import { validateRequest } from './validate.middleware';

export const validatePerfilId = validateRequest({ params: perfilIdParamsSchema });
export const validateCreatePerfil = validateRequest({ body: createPerfilSchema });
export const validateUpdatePerfil = validateRequest({
  params: perfilIdParamsSchema,
  body: updatePerfilSchema,
});
