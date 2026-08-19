const { Hospital } = require('../models');

/**
 * Determines which capabilities an emergency requires. Simplified rule set:
 * every obstetric emergency needs OT + obstetrician; blood/anaesthesia/NICU
 * are added based on risk signals already on file. Postnatal/PPD crises
 * route to a lighter capability set (no surgical requirement).
 */
function determineRequiredCapabilities(risk, emergencyType = 'obstetric') {
  if (emergencyType === 'postnatal_crisis') {
    return ['obstetrician'];
  }
  const caps = ['ot', 'obstetrician', 'anaesthesia'];
  if (risk?.silentFlags?.includes('hellp_syndrome') || risk?.status === 'urgent') caps.push('blood');
  if (risk?.factorBreakdown?.fetalHeartRate?.score >= 60) caps.push('nicu');
  return caps;
}

/**
 * Ranks hospitals by (1) how many required capabilities they satisfy, then
 * (2) a simulated distance/ETA. Real ETA/traffic APIs are out of scope for
 * the prototype — distance is a stored/simulated figure per hospital.
 */
async function rankCandidateHospitals(requiredCapabilities, region) {
  const hospitals = await Hospital.find({ acceptingEmergencies: true });

  const scored = hospitals.map((h) => {
    const satisfied = requiredCapabilities.filter((cap) => h.capabilities?.[cap]).length;
    const simulatedDistanceKm = h.region === region ? 8 + Math.random() * 10 : 15 + Math.random() * 20;
    return { hospital: h, satisfied, simulatedDistanceKm };
  });

  // Best-suitable first: full capability match beats partial match beats distance.
  scored.sort((a, b) => {
    if (b.satisfied !== a.satisfied) return b.satisfied - a.satisfied;
    return a.simulatedDistanceKm - b.simulatedDistanceKm;
  });

  return scored.map((s, i) => ({
    hospitalId: s.hospital._id,
    rank: i + 1,
    status: 'pending',
    etaMinutes: Math.round(s.simulatedDistanceKm * 1.8)
  }));
}

module.exports = { determineRequiredCapabilities, rankCandidateHospitals };
