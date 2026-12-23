const { reply } = require('./_shared');

exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') return reply(405, { error: 'Method not allowed' }, { Allow: 'GET' });
  const required = [
    'SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY',
    'ADMIN_AUTH_EMAIL', 'ADMIN_AUTH_USER_ID', 'ADMIN_RESET_PHONE',
    'ADMIN_SESSION_SECRET', 'TWILIO_ACCOUNT_SID', 'TWILIO_AUTH_TOKEN',
    'TWILIO_VERIFY_SERVICE_SID'
  ];
  const missing = required.filter((name) => !process.env[name]);
  return reply(200, {
    status: 'netlify-functions-deployed',
    backendConfigured: missing.length === 0,
    missingVariableNames: missing,
    note: 'This checks deployment and presence of configuration only. It does not send a test SMS or validate provider credentials.'
  });
};
