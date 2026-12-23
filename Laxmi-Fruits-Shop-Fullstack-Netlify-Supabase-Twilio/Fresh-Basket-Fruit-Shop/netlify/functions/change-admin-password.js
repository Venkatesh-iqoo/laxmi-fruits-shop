const { reply, env, supabaseAdmin, supabaseAuth, getAdminSession, clearSessionCookie } = require('./_shared');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return reply(405, { error: 'Method not allowed' }, { Allow: 'POST' });
  try {
    const session = getAdminSession(event);
    if (!session) return reply(401, { error: 'Your admin session expired. Please log in again.' });

    let body;
    try { body = JSON.parse(event.body || '{}'); }
    catch { return reply(400, { error: 'Invalid JSON request' }); }

    const currentPassword = String(body.currentPassword || '');
    const newPassword = String(body.newPassword || '');
    if (newPassword.length < 6 || newPassword.length > 72) {
      return reply(400, { error: 'New password must be 6–72 characters.' });
    }

    const email = env('ADMIN_AUTH_EMAIL').toLowerCase();
    const userId = env('ADMIN_AUTH_USER_ID');
    const { data, error } = await supabaseAuth().auth.signInWithPassword({ email, password: currentPassword });
    if (error || !data.user || data.user.id !== userId || session.userId !== userId) {
      return reply(401, { error: 'Current admin password is incorrect.' });
    }

    const { error: updateError } = await supabaseAdmin().auth.admin.updateUserById(userId, { password: newPassword });
    if (updateError) {
      console.error('change-admin-password update:', updateError.message);
      return reply(500, { error: 'Could not update the admin password.' });
    }
    return reply(200, { success: true, message: 'Admin password updated. Please log in again.' }, {
      'Set-Cookie': clearSessionCookie()
    });
  } catch (error) {
    console.error('change-admin-password:', error.message);
    return reply(500, { error: 'Password update backend is not configured correctly.' });
  }
};
