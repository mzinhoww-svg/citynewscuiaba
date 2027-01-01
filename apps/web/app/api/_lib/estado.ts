// Estado REAL de ModelOps para o Studio (só leitura). Nada aqui é simulado:
//  - o que é CONFIGURAÇÃO versionada (64 perfis, workflows, rituais, política de modelos) sai dos registros validados e diz de onde vem;
//  - o que é ESTADO (execuções de ritual, fila e custos do OpenBot, parada, consumo do mês) sai do PostgreSQL; sem banco, as rotas
//    respondem 503 (nunca um zero inventado).
// Acesso: admin e editor-chefe (`orcamento:read`, a mesma permissão do FinOps).
import { isEnabled } from '@ln/contracts';
import { validatePolicy } from '@ln/modelops';
import policyRaw from '@ln/modelops/policy-producao';
import { budgetConfig, budgetGate, killDetail } from './orcamento';
import { HttpError, json, type RouteFn } from './http';

type Modelo = { id: string; provider: string; excluded_by?: string; binding?: { openrouter_id?: string; price_as_of?: string } };

/** ModelOps: política carregada (config), flags e parada (estado) e consumo do mês no ledger canônico (estado). */
export const getModelopsEstado: RouteFn = async (_req, c) => {
  const check = validatePolicy(policyRaw);
  if (!check.ok || !check.policy) throw new HttpError(500, 'POLICY_INVALID', 'A política de modelos carregada é inválida.');
  const p = check.policy;
  const now = c.deps.now();
  const gate = budgetGate(c.deps.db);
  const [snap, kill] = await Promise.all([gate.snapshot(now), killDetail(c.deps.db)]);
  const cfg = budgetConfig();
  const qm = p.qualification?.mode;
  return json({
    data: {
      politica: {
        origem: '@ln/modelops/policy-producao (a política de PRODUÇÃO, a mesma do BudgetGate da Fábrica no worker; DP-116)',
        versao: p.version,
        tabelaDePrecosEm: p.rate_card_as_of,
        producaoHabilitada: p.rules.production_enabled,
        tetoMensalUsd: p.rules.hard_monthly_budget_usd,
        modelos: (p.models as unknown as Modelo[]).map((m) => ({ id: m.id, provedor: m.provider, excluidoPor: m.excluded_by ?? null, rotaOpenRouter: m.binding?.openrouter_id ?? null, precoEm: m.binding?.price_as_of ?? null })),
        rotas: p.routes,
        roteamentoPorTarefa: p.routing_by_task,
        qualificacao: qm
          ? { ligada: qm.enabled === true, candidatos: qm.candidates, tetoUsd: qm.cap_usd ?? null, tetoPorEtapaUsd: qm.stage_caps_usd ?? null }
          : null,
      },
      flags: { modelosHabilitados: isEnabled('modelosHabilitados', c.deps.flags) },
      parada: kill,
      consumo: {
        origem: 'PostgreSQL (ledger canônico budget_* + openbot_cost_entries e tarefas do OpenBot em curso: teto único, L-13)',
        mes: snap.monthKey,
        totalMicro: snap.totalMicro,
        modelopsMicro: snap.ownMicro,
        externoMicro: snap.externalMicro,
        tetoMicro: cfg.capMicro,
        verbaPorProvedorMicro: cfg.providerAllocationMicro,
        gastoPorProvedorMicro: snap.providerMicro,
        reservaDeAuditoriaMicro: { teto: cfg.reserveMicro, gasto: snap.reserveMicro },
        qualificacaoMicro: snap.qualificationMicro,
        reservasAbertas: snap.openReservations,
        reservasPendentes: snap.pendingReservations,
      },
    },
  });
};
