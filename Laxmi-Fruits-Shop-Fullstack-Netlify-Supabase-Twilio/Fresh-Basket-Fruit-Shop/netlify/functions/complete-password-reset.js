const { reply, env, supabaseAdmin, twilioVerify } = require('./_shared');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return reply(405, { error: 'Method not allowed' }, { Allow: 'POST' });
  try {
    let body;
    try { body = JSON.parse(event.body || '{}'); }
    catch { return reply(400, { error: 'Invalid JSON request' }); }

    const phone = env('ADMIN_RESET_PHONE');
    const otp = String(body.otp || '').trim();
    const newPassword = String(body.newPassword || '');
    if (!/^\d{6}$/.test(otp)) return reply(400, { error: 'Enter the 6-digit OTP you received.' });
    if (newPassword.length < 6 || newPassword.length > 72) {
      return reply(400, { error: 'Password must be 6–72 characters. Choose a longer password for better security.' });
    }

    const verification = await twilioVerify('VerificationCheck', { To: phone, Code: otp });
    if (verification.status !== 'approved') return reply(400, { error: 'OTP is incorrect or expired.' });

    const userId = env('ADMIN_AUTH_USER_ID');
    const { error } = await supabaseAdmin().auth.admin.updateUserById(userId, { password: newPassword });
    if (error) {
      console.error('Supabase password update:', error.message);
      return reply(500, { error: 'OTP was accepted, but the password update failed. Contact the site administrator.' });
    }
    return reply(200, { success: true, message: 'Admin password has been reset. Log in with the new password.' }, {
      'Set-Cookie': require('./_shared').clearSessionCookie()
    });
  } catch (error) {
    console.error('complete-password-reset:', error.message);
    return reply(500, { error: 'Password reset could not be completed. Check the backend configuration.' });
  }
};
