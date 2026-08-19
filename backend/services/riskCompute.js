const { HealthObservation, RiskLog, MotherProfile } = require('../models');
const { calculateRisk } = require('./riskEngine');

/**
 * Pulls the most recent value for each observation type, builds the risk
 * engine's input shape, runs the calculation, and persists a new RiskLog.
 * Called after every nurse Visit Report submission (Section 5d/7).
 */
async function recalculateRisk(motherId, freshVitals = {}, freshSymptoms = []) {
  const profile = await MotherProfile.findById(motherId);
  if (!profile) throw new Error('Mother profile not found');

  const inputs = {
    age: profile.age,
    distanceToHospitalKm: profile.distanceToHospitalKm,
    priorComplications: profile.priorComplications || [],
    symptoms: freshSymptoms,
    bp: freshVitals.bp
      ? { systolic: Number(freshVitals.bp.split('/')[0]), diastolic: Number(freshVitals.bp.split('/')[1]) }
      : undefined,
    hemoglobin: freshVitals.hemoglobin != null ? Number(freshVitals.hemoglobin) : undefined,
    bloodSugar: freshVitals.bloodSugar != null ? Number(freshVitals.bloodSugar) : undefined,
    fetalHeartRate: freshVitals.fetalHeartRate != null ? Number(freshVitals.fetalHeartRate) : undefined,
    edemaGrade: freshVitals.edemaGrade,
    proteinuriaLevel: freshVitals.proteinuriaLevel,
    bmi: freshVitals.bmi != null ? Number(freshVitals.bmi) : undefined
  };

  const result = calculateRisk(inputs, profile.region);

  const riskLog = await RiskLog.create({
    motherId,
    calibratedScore: result.calibratedScore,
    uncalibratedScore: result.uncalibratedScore,
    multiplierApplied: result.multiplierApplied,
    factorBreakdown: result.factorBreakdown,
    status: result.status,
    silentFlags: result.silentFlags
  });

  // Persist raw observations for audit trail
  const obsEntries = [];
  if (freshVitals.bp) obsEntries.push({ type: 'bp', value: freshVitals.bp });
  if (freshVitals.hemoglobin != null) obsEntries.push({ type: 'hemoglobin', value: freshVitals.hemoglobin });
  if (freshVitals.bloodSugar != null) obsEntries.push({ type: 'bloodSugar', value: freshVitals.bloodSugar });
  if (freshVitals.fetalHeartRate != null) obsEntries.push({ type: 'fetalHeartRate', value: freshVitals.fetalHeartRate });
  if (freshVitals.edemaGrade) obsEntries.push({ type: 'edemaProteinuria', value: { edemaGrade: freshVitals.edemaGrade, proteinuriaLevel: freshVitals.proteinuriaLevel } });
  if (freshVitals.bmi != null) obsEntries.push({ type: 'weightBmi', value: freshVitals.bmi });

  if (obsEntries.length) {
    await HealthObservation.insertMany(obsEntries.map(o => ({
      motherId, type: o.type, value: o.value, source: 'nurse', verified: true
    })));
  }

  return riskLog;
}

module.exports = { recalculateRisk };
