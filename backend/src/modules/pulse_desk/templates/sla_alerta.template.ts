import { SlaRiskStatus } from '../utils/sla-calculator.util';

export interface SlaAlertTemplateParams {
  protocolo: string;
  titulo: string;
  filaNome: string;
  prioridade: string;
  riskStatus: SlaRiskStatus;
  remainingMinutes: number;
  responsavelNome: string | null;
}

export function buildSlaAlertMessage(params: SlaAlertTemplateParams): {
  titulo: string;
  mensagem: string;
} {
  const responsavel = params.responsavelNome ?? 'Sem responsável atribuído';

  if (params.riskStatus === 'estourado') {
    const overdue = Math.abs(params.remainingMinutes);
    return {
      titulo: `SLA Estourado: ${params.protocolo} (${params.filaNome})`,
      mensagem: `O chamado "${params.titulo}" [${params.prioridade.toUpperCase()}] excedeu o prazo de SLA em ${overdue} min. Responsável: ${responsavel}.`,
    };
  }

  return {
    titulo: `SLA em Risco: ${params.protocolo} (${params.filaNome})`,
    mensagem: `Restam ${Math.max(params.remainingMinutes, 0)} min para o vencimento do SLA do chamado "${params.titulo}" [${params.prioridade.toUpperCase()}]. Responsável: ${responsavel}.`,
  };
}
