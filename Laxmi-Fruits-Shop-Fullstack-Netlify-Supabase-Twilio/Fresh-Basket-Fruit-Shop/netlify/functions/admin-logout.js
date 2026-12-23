const { reply, clearSessionCookie } = require('./_shared');

exports.handler = async (event) => {
  if (event.httpMethod !== 'POST') return reply(405, { error: 'Method not allowed' }, { Allow: 'POST' });
  return reply(200, { success: true }, { 'Set-Cookie': clearSessionCookie() });
};
