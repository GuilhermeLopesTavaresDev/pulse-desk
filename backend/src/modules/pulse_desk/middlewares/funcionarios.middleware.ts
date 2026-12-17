import {
  createFuncionarioSchema,
  funcionarioIdParamsSchema,
  updateFuncionarioSchema,
} from '../schemas/funcionarios.schema';
import { validateRequest } from './validate.middleware';

export const validateFuncionarioId = validateRequest({
  params: funcionarioIdParamsSchema,
});
export const validateCreateFuncionario = validateRequest({
  body: createFuncionarioSchema,
});
export const validateUpdateFuncionario = validateRequest({
  params: funcionarioIdParamsSchema,
  body: updateFuncionarioSchema,
});
