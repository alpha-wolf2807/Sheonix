/*
  RISK ENGINE — 9 weighted factors, exact weights, do not alter.
  Blood Pressure 22% · Hemoglobin 16% · Blood Sugar 14% · Fetal Heart Rate 12%
  Edema+Proteinuria 10% · Weight/BMI 8% · Obstetric History 8% · Age 6% · Distance 4%
*/

const WEIGHTS = {
  bp: 0.22,
  hemoglobin: 0.16,
  bloodSugar: 0.14,
  fetalHeartRate: 0.12,
  edemaProteinuria: 0.10,
  weightBmi: 0.08,
  obstetricHistory: 0.08,
  age: 0.06,
  distance: 0.04
};

const BIAS_MULTIPLIERS = {
  urban: 1.0,
  semi_urban: 1.15,
  rural: 1.35,
  hilly: 1.40,
  tribal: 1.50
};

function scoreBP(systolic, diastolic) {
  if (systolic >= 160 || diastolic >= 110) return 100;
  if (systolic >= 140 || diastolic >= 90) return 80;
  if (systolic >= 120 || diastolic >= 80) return 40;
  return 10;
}

function scoreHemoglobin(g) {
  if (g < 7) return 100;
  if (g < 11) return 70;
  return 10;
}

function scoreBloodSugar(mgdl) {
  if (mgdl >= 200) return 100;
  if (mgdl >= 140) return 70;
  return 10;
}

function scoreFHR(bpm) {
  if (bpm < 100 || bpm > 180) return 100;
  if (bpm < 110 || bpm > 160) return 60;
  return 10;
}

function scoreEdemaProteinuria(edemaGrade, proteinuriaLevel) {
  if (edemaGrade === 'severe' || proteinuriaLevel === '3+') return 100;
  if (proteinuriaLevel === '1+' || proteinuriaLevel === '2+') return 85;
  if (edemaGrade === 'mild' || edemaGrade === 'moderate') return 50;
  return 10;
}

function scoreWeightBmi(bmi) {
  if (bmi == null) return 10;
  if (bmi < 16 || bmi > 35) return 100;
  if (bmi < 18.5 || bmi > 28) return 60;
  return 10;
}

function scoreObstetricHistory(priorComplications = []) {
  if (priorComplications.length >= 2) return 100;
  if (priorComplications.length === 1) return 60;
  return 10;
}

function scoreAge(age) {
  if (age < 16 || age >= 40) return 100;
  if (age < 18 || age >= 35) return 70;
  return 10;
}

function scoreDistance(km) {
  if (km > 20) return 90;
  if (km >= 5) return 50;
  return 5;
}

/**
 * @param {object} inputs - latest known values for each factor
 * @param {string} region - urban|semi_urban|rural|hilly|tribal
 */
function calculateRisk(inputs, region) {
  const factorBreakdown = {};

  const bpScore = inputs.bp ? scoreBP(inputs.bp.systolic, inputs.bp.diastolic) : 10;
  factorBreakdown.bp = { score: bpScore, weight: WEIGHTS.bp };

  const hbScore = inputs.hemoglobin != null ? scoreHemoglobin(inputs.hemoglobin) : 10;
  factorBreakdown.hemoglobin = { score: hbScore, weight: WEIGHTS.hemoglobin };

  const sugarScore = inputs.bloodSugar != null ? scoreBloodSugar(inputs.bloodSugar) : 10;
  factorBreakdown.bloodSugar = { score: sugarScore, weight: WEIGHTS.bloodSugar };

  const fhrScore = inputs.fetalHeartRate != null ? scoreFHR(inputs.fetalHeartRate) : 10;
  factorBreakdown.fetalHeartRate = { score: fhrScore, weight: WEIGHTS.fetalHeartRate };

  const edemaScore = scoreEdemaProteinuria(inputs.edemaGrade || 'none', inputs.proteinuriaLevel || 'none');
  factorBreakdown.edemaProteinuria = { score: edemaScore, weight: WEIGHTS.edemaProteinuria };

  const bmiScore = scoreWeightBmi(inputs.bmi);
  factorBreakdown.weightBmi = { score: bmiScore, weight: WEIGHTS.weightBmi };

  const obhScore = scoreObstetricHistory(inputs.priorComplications || []);
  factorBreakdown.obstetricHistory = { score: obhScore, weight: WEIGHTS.obstetricHistory };

  const ageScore = scoreAge(inputs.age);
  factorBreakdown.age = { score: ageScore, weight: WEIGHTS.age };

  const distScore = scoreDistance(inputs.distanceToHospitalKm ?? 8);
  factorBreakdown.distance = { score: distScore, weight: WEIGHTS.distance };

  const uncalibratedScore = Object.values(factorBreakdown)
    .reduce((sum, f) => sum + f.score * f.weight, 0);

  const multiplier = BIAS_MULTIPLIERS[region] ?? 1.0;
  const calibratedScore = Math.min(100, uncalibratedScore * multiplier);

  let status = 'stable';
  if (calibratedScore >= 70) status = 'urgent';
  else if (calibratedScore >= 40) status = 'needs_attention';

  const silentFlags = detectSilentFlags(inputs);
  if (silentFlags.length > 0 && status !== 'urgent') status = 'urgent';

  return { calibratedScore, uncalibratedScore, multiplierApplied: multiplier, factorBreakdown, status, silentFlags };
}

function detectSilentFlags(inputs) {
  const flags = [];
  const symptoms = (inputs.symptoms || []).map(s => s.toLowerCase());
  const hasSymptom = (s) => symptoms.some(sym => sym.includes(s));

  if (hasSymptom('headache') && hasSymptom('swelling')) flags.push('preeclampsia');
  if (hasSymptom('visual') && inputs.bp && inputs.bp.systolic >= 140) flags.push('hypertensive_crisis');
  if (hasSymptom('epigastric') && inputs.bp && inputs.bp.systolic >= 140) flags.push('hellp_syndrome');
  if (inputs.fetalHeartRate != null && (inputs.fetalHeartRate < 100 || inputs.fetalHeartRate > 180) && inputs.bp && inputs.bp.systolic >= 140) {
    flags.push('possible_fetal_distress');
  }
  return flags;
}

module.exports = { calculateRisk, WEIGHTS, BIAS_MULTIPLIERS };
