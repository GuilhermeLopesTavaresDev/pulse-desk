import { validateRequest } from './validate.middleware';
import {
  assignChamadoSchema,
  chamadoIdParamsSchema,
  createChamadoSchema,
  createComentarioSchema,
  listChamadosQuerySchema,
  updateChamadoStatusSchema,
} from '../schemas/chamados.schema';

export const validateListChamados = validateRequest({ query: listChamadosQuerySchema });
export const validateChamadoId = validateRequest({ params: chamadoIdParamsSchema });
export const validateCreateChamado = validateRequest({ body: createChamadoSchema });
export const validateUpdateChamadoStatus = validateRequest({
  params: chamadoIdParamsSchema,
  body: updateChamadoStatusSchema,
});
export const validateAssignChamado = validateRequest({
  params: chamadoIdParamsSchema,
  body: assignChamadoSchema,
});
export const validateCreateComentario = validateRequest({
  params: chamadoIdParamsSchema,
  body: createComentarioSchema,
});
