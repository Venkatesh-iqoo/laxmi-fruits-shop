const { reply, env, supabaseAuth, createSessionCookie } = require('./_shared');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return reply(405, { error: 'Method not allowed' }, { Allow: 'POST' });
  try {
    const body = JSON.parse(event.body || '{}');
    const password = String(body.password || '');
    if (!password || password.length > 72) return reply(401, { error: 'Incorrect admin password.' });

    const email = env('ADMIN_AUTH_EMAIL').toLowerCase();
    const expectedUserId = env('ADMIN_AUTH_USER_ID');
    const { data, error } = await supabaseAuth().auth.signInWithPassword({ email, password });
    if (error || !data.user || data.user.id !== expectedUserId) {
      return reply(401, { error: 'Incorrect admin password.' });
    }

    return reply(200, { success: true, message: 'Admin login accepted.' }, {
      'Set-Cookie': createSessionCookie(expectedUserId)
    });
  } catch (error) {
    console.error('admin-login:', error.message);
    return reply(500, { error: 'Admin login backend is not configured. Check the Netlify environment variables.' });
  }
};
