// src/services/criteriaPresetService.ts

// Acesso ao Pré-set de Critérios (US07): integra com o backend real em PostgreSQL
// e preserva o mock com delay simulado em modo mock ou testes unitários (US07).
import type { PresetCriterion } from "../types/performanceTable";
import { criteriaPresetMock } from "../mocks/criteriaPreset.mock";
import { IS_TEST, USE_REAL_API } from "./apiMode";
import { authFetch } from "./authFetch";

// Tempo de resposta simulado para testes unitários/mock
const FAKE_DELAY_MS = 400;

function wait<T>(value: () => T): Promise<T> {
  return new Promise((resolve, reject) =>
    setTimeout(() => {
      try {
        resolve(value());
      } catch (error) {
        reject(error);
      }
    }, FAKE_DELAY_MS)
  );
}

export const criteriaPresetService = {
  async fetchPreset(presetId: string): Promise<PresetCriterion[]> {
    if (!USE_REAL_API || IS_TEST) {
      return wait(() => criteriaPresetMock.getPreset(presetId));
    }

    const response = await authFetch(`/api/v1/problems/${presetId}/criteria-preset`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => null);
      throw new Error(errBody?.message || "Não foi possível carregar os critérios.");
    }

    return (await response.json()) as PresetCriterion[];
  },

  async savePreset(presetId: string, criteria: PresetCriterion[]): Promise<PresetCriterion[]> {
    if (!USE_REAL_API || IS_TEST) {
      return wait(() => criteriaPresetMock.savePreset(presetId, criteria));
    }

    const response = await authFetch(`/api/v1/problems/${presetId}/criteria-preset`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(criteria),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => null);
      throw new Error(errBody?.message || "Não foi possível salvar o pré-set. Tente novamente.");
    }

    return (await response.json()) as PresetCriterion[];
  },
};
