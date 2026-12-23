const { reply, getAdminSession } = require('./_shared');

exports.handler = async (event) => {
  if (event.httpMethod !== 'GET') return reply(405, { error: 'Method not allowed' }, { Allow: 'GET' });
  const session = getAdminSession(event);
  if (!session) return reply(401, { authenticated: false, error: 'Admin session expired. Please log in again.' });
  return reply(200, { authenticated: true, expiresAt: session.expiresAt });
};
