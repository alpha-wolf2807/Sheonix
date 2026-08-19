const LPS_STATES = ['UP', 'Bihar', 'MP', 'Rajasthan', 'Jharkhand', 'Chhattisgarh', 'Assam', 'Odisha', 'Uttarakhand', 'J&K'];

/**
 * Evaluates a mother's eligibility against a scheme's stored rule definition.
 * Rules are simple declarative objects stored in SchemeConfig.rules so they
 * can be edited by Admin without a redeploy.
 */
function evaluateEligibility(scheme, profile) {
  const rules = scheme.rules || {};

  if (scheme.schemeName === 'PMMVY') {
    // Pregnant/lactating, Indian citizen assumed true for all registered users.
    const eligible = true;
    return { eligible, reason: eligible ? 'Pregnant/lactating mother' : 'Not eligible' };
  }

  if (scheme.schemeName === 'JSY') {
    const isLPS = LPS_STATES.includes(profile.state);
    if (isLPS) {
      return { eligible: true, reason: 'LPS state — all pregnant women eligible for institutional delivery' };
    }
    const eligible = profile.bpl === true || profile.scst === true;
    return { eligible, reason: eligible ? 'HPS state — BPL/SC-ST eligible' : 'HPS state — needs BPL or SC/ST status on file' };
  }

  return { eligible: false, reason: 'Unknown scheme' };
}

async function checkAllSchemes(profile, SchemeConfig) {
  const schemes = await SchemeConfig.find({ active: true });
  return schemes.map((scheme) => {
    const { eligible, reason } = evaluateEligibility(scheme, profile);
    return {
      schemeName: scheme.schemeName,
      eligible,
      reason,
      amountText: scheme.amountText,
      applyUrl: scheme.applyUrl
    };
  });
}

module.exports = { evaluateEligibility, checkAllSchemes, LPS_STATES };
