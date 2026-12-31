import { useCallback } from "react";

const LEAD_STORAGE_KEY = "ngs_lead_v1";

export type StoredLead = {
  name: string;
  email: string;
  phone: string;
  consent_at: string;
};

export function getStoredLead(): StoredLead | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(LEAD_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredLead;
    if (parsed?.email && parsed?.phone && parsed?.name) return parsed;
  } catch { /* ignore */ }
  return null;
}

export function saveLead(lead: StoredLead) {
  try { localStorage.setItem(LEAD_STORAGE_KEY, JSON.stringify(lead)); } catch { /* ignore */ }
}

export { LEAD_STORAGE_KEY };

/**
 * Returns `requestLead(url, label)`:
 * Registra o clique no GTM e abre o destino direto (checkout ou e-mail).
 * Antes passava por `/start`, que dependia do banco de leads (pausado desde 15/08/2026)
 * e impedia o visitante de chegar ao destino.
 */
export function useLeadCapture() {
  const requestLead = useCallback((url: string, label?: string) => {
    try {
      const w = window as unknown as { dataLayer?: Array<Record<string, unknown>> };
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ event: "lead_click", lead_destination: label ?? "" });
    } catch { /* ignore */ }
    window.location.href = url;
  }, []);

  return { requestLead };
}
