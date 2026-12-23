const { reply, env, twilioVerify, checkAndRecordOtpRequest } = require('./_shared');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return reply(405, { error: 'Method not allowed' }, { Allow: 'POST' });
  try {
    // The destination is read only from Netlify environment variables; the browser cannot change it.
    const phone = env('ADMIN_RESET_PHONE');
    const allowed = await checkAndRecordOtpRequest(event);
    if (!allowed) return reply(429, { error: 'Too many OTP requests. Please wait 15 minutes before trying again.' });

    const result = await twilioVerify('Verifications', { To: phone, Channel: 'sms' });
    return reply(200, { success: true, message: 'OTP request accepted by the SMS provider.', status: result.status });
  } catch (error) {
    console.error('start-password-reset:', error.message);
    return reply(500, { error: error.message.includes('rate-limit') || error.message.includes('record OTP')
      ? error.message
      : 'Could not send OTP. Check the Supabase and SMS-provider configuration.' });
  }
};
