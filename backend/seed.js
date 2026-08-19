require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, MotherProfile, Hospital, Ambulance, SchemeConfig, VoiceQA, RiskLog } = require('./models');
const { calculateRisk } = require('./services/riskEngine');

async function hash(pw) { return bcrypt.hash(pw, 10); }

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('[seed] Connected. Clearing existing demo data...');

  await Promise.all([
    User.deleteMany({}), MotherProfile.deleteMany({}), Hospital.deleteMany({}),
    Ambulance.deleteMany({}), SchemeConfig.deleteMany({}), VoiceQA.deleteMany({}), RiskLog.deleteMany({})
  ]);

  // ---------- Admin ----------
  const admin = await User.create({
    role: 'admin', name: 'Sheon Admin', phone: '9000000001', email: 'admin@sheon.com',
    passwordHash: await hash('Admin@1234'), status: 'active', createdBy: 'admin'
  });

  // ---------- Hospital ----------
  const hospitalUser = await User.create({
    role: 'hospital', name: 'City General Hospital', phone: '9000000002', email: 'hospital@sheon.com',
    passwordHash: await hash('Hospital@1234'), region: 'urban', status: 'active', createdBy: 'admin'
  });
  const hospital = await Hospital.create({
    userId: hospitalUser._id, name: 'City General Hospital', region: 'urban',
    capabilities: { ot: true, blood: true, obstetrician: true, anaesthesia: true, nicu: true },
    acceptingEmergencies: true, createdByAdminId: admin._id
  });

  const hospital2User = await User.create({
    role: 'hospital', name: 'Rural Community Health Centre', phone: '9000000003', email: 'hospital2@sheon.com',
    passwordHash: await hash('Hospital@1234'), region: 'rural', status: 'active', createdBy: 'admin'
  });
  await Hospital.create({
    userId: hospital2User._id, name: 'Rural Community Health Centre', region: 'rural',
    capabilities: { ot: false, blood: true, obstetrician: true, anaesthesia: false, nicu: false },
    acceptingEmergencies: true, createdByAdminId: admin._id
  });

  // ---------- Doctor ----------
  const doctor = await User.create({
    role: 'doctor', name: 'Dr. Ananya Rao', phone: '9000000004', email: 'doctor@sheon.com',
    passwordHash: await hash('Demo@1234'), region: 'urban', status: 'active',
    createdBy: 'hospital', createdByHospitalId: hospital._id
  });

  // ---------- Nurse ----------
  const nurse = await User.create({
    role: 'nurse', name: 'Nurse Priya Menon', phone: '9000000005', email: 'nurse@sheon.com',
    passwordHash: await hash('Demo@1234'), region: 'rural', status: 'active',
    createdBy: 'hospital', createdByHospitalId: hospital._id
  });

  // ---------- Ambulance ----------
  const ambulanceUser = await User.create({
    role: 'ambulance', name: 'Ambulance Unit 7', phone: '9000000006', email: 'ambulance@sheon.com',
    passwordHash: await hash('Demo@1234'), region: 'urban', status: 'active', createdBy: 'admin'
  });
  await Ambulance.create({
    userId: ambulanceUser._id, hospitalId: hospital._id, driverName: 'Ravi Kumar', phone: '9000000006', status: 'available'
  });

  // ---------- Mothers ----------
  const mother1User = await User.create({
    role: 'mother', name: 'Kavya Sharma', phone: '9000000010', email: 'mother1@sheon.com',
    passwordHash: await hash('Demo@1234'), region: 'urban', status: 'active', createdBy: 'self'
  });
  const mother1 = await MotherProfile.create({
    userId: mother1User._id, age: 27, pregnancyWeek: 26, region: 'urban', stage: 'prenatal',
    emergencyContact: '9000000099', distanceToHospitalKm: 4,
    assignedDoctorId: doctor._id, assignedNurseId: nurse._id, nurseVisitActive: true
  });
  mother1User.linkedMotherProfile = mother1._id;
  await mother1User.save();

  const mother2User = await User.create({
    role: 'mother', name: 'Lakshmi Devi', phone: '9000000011', email: 'mother2@sheon.com',
    passwordHash: await hash('Demo@1234'), region: 'tribal', status: 'active', createdBy: 'hospital', createdByHospitalId: hospital2User._id
  });
  const mother2 = await MotherProfile.create({
    userId: mother2User._id, age: 34, pregnancyWeek: 32, region: 'tribal', stage: 'prenatal',
    emergencyContact: '9000000098', distanceToHospitalKm: 27,
    assignedDoctorId: doctor._id, nurseVisitActive: false, // demonstrates the pre-assignment gate
    hospitalOnboarded: true, hospitalId: hospital._id
  });
  mother2User.linkedMotherProfile = mother2._id;
  mother2User.remoteToken = require('crypto').randomBytes(16).toString('hex');
  await mother2User.save();

  const mother3User = await User.create({
    role: 'mother', name: 'Fatima Sheikh', phone: '9000000012', email: 'mother3@sheon.com',
    passwordHash: await hash('Demo@1234'), region: 'semi_urban', status: 'active', createdBy: 'self'
  });
  const mother3 = await MotherProfile.create({
    userId: mother3User._id, age: 22, pregnancyWeek: 6, region: 'semi_urban', stage: 'postnatal',
    emergencyContact: '9000000097', distanceToHospitalKm: 9,
    assignedDoctorId: doctor._id, assignedNurseId: nurse._id, nurseVisitActive: true
  });
  mother3User.linkedMotherProfile = mother3._id;
  await mother3User.save();

  // ---------- Seed a risk log for mother1 (stable) and mother2 (urgent, demonstrates bias multiplier) ----------
  const r1 = calculateRisk({
    age: 27, distanceToHospitalKm: 4, priorComplications: [],
    bp: { systolic: 118, diastolic: 76 }, hemoglobin: 12, bloodSugar: 95, fetalHeartRate: 140,
    edemaGrade: 'none', proteinuriaLevel: 'none', bmi: 23, symptoms: []
  }, 'urban');
  await RiskLog.create({ motherId: mother1._id, ...r1 });

  const r2 = calculateRisk({
    age: 34, distanceToHospitalKm: 27, priorComplications: ['previous_c_section'],
    bp: { systolic: 142, diastolic: 92 }, hemoglobin: 9.5, bloodSugar: 110, fetalHeartRate: 155,
    edemaGrade: 'mild', proteinuriaLevel: 'none', bmi: 24, symptoms: []
  }, 'tribal');
  await RiskLog.create({ motherId: mother2._id, ...r2 });

  // ---------- Scheme config ----------
  await SchemeConfig.create([
    {
      schemeName: 'PMMVY', active: true,
      amountText: '₹5,000 for first child (2 installments); ₹6,000 for second child if girl',
      applyUrl: 'https://pmmvy.wcd.gov.in/',
      rules: { citizenship: 'IN', status: ['pregnant', 'lactating'] }
    },
    {
      schemeName: 'JSY', active: true,
      amountText: 'Institutional delivery incentive — ₹1,400 rural / ₹1,000 urban (LPS states); ₹700/₹600 (HPS, BPL/SC-ST only)',
      applyUrl: 'https://nhm.gov.in/index1.php?lang=1&level=3&sublinkid=841&lid=309',
      rules: { lpsStates: ['UP', 'Bihar', 'MP', 'Rajasthan', 'Jharkhand', 'Chhattisgarh', 'Assam', 'Odisha', 'Uttarakhand', 'J&K'] }
    }
  ]);

  // ---------- Voice QA seed (5 pairs, per build prompt Section 11) ----------
  await VoiceQA.create([
    {
      question: 'What should I eat during pregnancy?',
      keywords: ['eat', 'food', 'diet', 'nutrition', 'meal'],
      answer: "Focus on iron-rich foods like leafy greens and lentils, calcium from milk or curd, and plenty of water. Your nutrition panel has a plan built for your trimester — I can open it if you'd like."
    },
    {
      question: 'When should I contact my doctor?',
      keywords: ['doctor', 'contact', 'warning', 'emergency', 'symptoms'],
      answer: 'Reach out right away if you notice heavy bleeding, severe headache, blurred vision, swelling in your hands or face, or reduced baby movement. For anything urgent, use the SOS button instead of waiting for a chat reply.'
    },
    {
      question: 'What does the SOS button do?',
      keywords: ['sos', 'emergency', 'button', 'help'],
      answer: 'SOS instantly alerts your nurse and doctor, shares your location and latest health details, and starts finding the nearest hospital that can actually treat your emergency. Use it anytime you feel something is seriously wrong.'
    },
    {
      question: 'How do I request a nurse visit?',
      keywords: ['nurse', 'visit', 'request', 'home'],
      answer: "Go to your Health tab and tap Request Nurse Visit, or use the Nurse Visit button on your Remote. If it's greyed out, your doctor hasn't assigned you a nurse yet — that happens automatically soon after your profile is reviewed."
    },
    {
      question: 'What government schemes am I eligible for?',
      keywords: ['scheme', 'government', 'money', 'benefit', 'eligible', 'pmmvy', 'jsy'],
      answer: "Based on your profile, I've already checked this for you — open the Government Schemes card on your home screen to see what you qualify for and apply directly."
    }
  ]);

  console.log('[seed] Done.');
  console.log('----------------------------------------------------');
  console.log('Demo accounts (all passwords shown next to email):');
  console.log('  Admin:     admin@sheon.com / Admin@1234');
  console.log('  Hospital:  hospital@sheon.com / Hospital@1234');
  console.log('  Doctor:    doctor@sheon.com / Demo@1234');
  console.log('  Nurse:     nurse@sheon.com / Demo@1234');
  console.log('  Ambulance: ambulance@sheon.com / Demo@1234');
  console.log('  Mother 1 (urban, stable):        mother1@sheon.com / Demo@1234');
  console.log('  Mother 2 (tribal, no nurse yet):  mother2@sheon.com / Demo@1234');
  console.log('  Mother 3 (postnatal):             mother3@sheon.com / Demo@1234');
  console.log(`  Mother 2's Remote token: ${mother2User.remoteToken}`);
  console.log('----------------------------------------------------');

  await mongoose.disconnect();
}

seed().catch((err) => { console.error(err); process.exit(1); });
