const { SMSLog } = require('../models');

let twilioClient = null;
if (process.env.SMS_PROVIDER === 'twilio' && process.env.TWILIO_ACCOUNT_SID) {
  try {
    const twilio = require('twilio');
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
  } catch (e) {
    console.warn('[sms] Twilio not configured — SMS will be logged only.');
  }
}

async function sendSMS(toPhone, message, purpose) {
  let status = 'sent';
  try {
    if (twilioClient) {
      await twilioClient.messages.create({
        body: message,
        from: process.env.TWILIO_PHONE_NUMBER,
        to: toPhone
      });
    } else {
      // No provider configured — log only, so local/demo environments still work.
      console.log(`[sms:${purpose}] -> ${toPhone}: ${message}`);
    }
  } catch (err) {
    status = 'failed';
    console.error('[sms] send failed:', err.message);
  }

  await SMSLog.create({ toPhone, message, purpose, status });
  return status;
}

module.exports = { sendSMS };
