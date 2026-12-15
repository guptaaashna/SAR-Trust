/**
 * SAR-Trust Geospatial Forecasting & Trust Scoring Service
 *
 * Implements the core weighted SAR trust formula and mandatory security override rules:
 * - Mandatory security failure (signature, SHA-256, or replay fail) overrides numerical trust score -> QUARANTINE.
 * - Mode selection: GROUND (healthy primary) -> SAR FALLBACK (archived SAR trusted) -> ABSTAIN (no trustworthy data).
 */

export const TRUST_WEIGHTS = {
  authenticity: 0.25,
  integrity: 0.25,
  provenance: 0.15,
  quality: 0.15,
  forensic: 0.20,
};

export function computeWeightedTrustScore(metrics, securityChecks) {
  const mandatoryFail =
    !securityChecks.signatureValid ||
    !securityChecks.hashValid ||
    !securityChecks.replayValid;

  const rawScore =
    metrics.authenticity * TRUST_WEIGHTS.authenticity +
    metrics.integrity * TRUST_WEIGHTS.integrity +
    metrics.provenance * TRUST_WEIGHTS.provenance +
    metrics.quality * TRUST_WEIGHTS.quality +
    metrics.forensic * TRUST_WEIGHTS.forensic;

  const rounded = Math.round(rawScore * 10) / 10;

  if (mandatoryFail) {
    return {
      score: Math.min(rounded, 28.0),
      rawScore: rounded,
      mandatoryOverride: true,
      decision: 'QUARANTINE',
      reason: 'Mandatory cryptographic or replay verification failure overrides numerical trust score.',
    };
  }

  let decision = 'ACCEPT';
  let reason = 'All security and forensic thresholds satisfied.';
  if (rounded < 55) {
    decision = 'QUARANTINE';
    reason = 'Weighted trust score below minimum operational threshold (55.0).';
  } else if (rounded < 80) {
    decision = 'DOWN-WEIGHT';
    reason = 'Moderate quality/age or forensic uncertainty; applied reduced fusion weight.';
  }

  return {
    score: rounded,
    rawScore: rounded,
    mandatoryOverride: false,
    decision,
    reason,
  };
}

export function resolveForecastMode({ groundTrustworthy, groundAvailable, trustedSarAvailable }) {
  if (groundAvailable && groundTrustworthy) {
    return 'GROUND';
  }
  if (trustedSarAvailable) {
    return 'SAR FALLBACK';
  }
  return 'ABSTAIN';
}
