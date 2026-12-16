export interface ChamadoCriadoTemplateParams {
  protocolo: string;
  titulo: string;
  filaNome: string;
  prioridade: string;
  solicitanteNome: string;
  slaDueAt: Date;
}

export function buildChamadoCriadoMessage(params: ChamadoCriadoTemplateParams): {
  titulo: string;
  mensagem: string;
} {
  return {
    titulo: `Novo chamado ${params.protocolo} na fila ${params.filaNome}`,
    mensagem: `${params.solicitanteNome} abriu "${params.titulo}" com prioridade ${params.prioridade.toUpperCase()}. Prazo de SLA: ${params.slaDueAt.toISOString()}.`,
  };
}
