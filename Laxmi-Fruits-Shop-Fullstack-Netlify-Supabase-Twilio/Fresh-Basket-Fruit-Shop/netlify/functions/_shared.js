const crypto = require('crypto');
const { createClient } = require('@supabase/supabase-js');

const COOKIE_NAME = 'laxmi_admin_session';
const SESSION_SECONDS = 6 * 60 * 60;
const jsonHeaders = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store, max-age=0',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer'
};

function reply(statusCode, body, extraHeaders = {}) {
  return { statusCode, headers: { ...jsonHeaders, ...extraHeaders }, body: JSON.stringify(body) };
}

function env(name) {
  const value = process.env[name];
  if (!value || !String(value).trim()) throw new Error(`Missing server environment variable: ${name}`);
  return String(value).trim();
}

function supabaseAdmin() {
  return createClient(env('SUPABASE_URL'), env('SUPABASE_SERVICE_ROLE_KEY'), {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

function supabaseAuth() {
  return createClient(env('SUPABASE_URL'), env('SUPABASE_ANON_KEY'), {
    auth: { autoRefreshToken: false, persistSession: false }
  });
}

async function twilioVerify(path, params) {
  const accountSid = env('TWILIO_ACCOUNT_SID');
  const authToken = env('TWILIO_AUTH_TOKEN');
  const serviceSid = env('TWILIO_VERIFY_SERVICE_SID');
  const auth = Buffer.from(`${accountSid}:${authToken}`).toString('base64');
  const response = await fetch(`https://verify.twilio.com/v2/Services/${serviceSid}/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded'
    },
    body: new URLSearchParams(params)
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || 'SMS verification provider error');
    error.status = response.status;
    throw error;
  }
  return data;
}

function readBody(event) {
  try { return JSON.parse(event.body || '{}'); }
  catch { return null; }
}

function cookieValue(event, name) {
  const raw = event.headers?.cookie || event.headers?.Cookie || '';
  for (const piece of raw.split(';')) {
    const part = piece.trim();
    const index = part.indexOf('=');
    if (index > 0 && part.slice(0, index) === name) return decodeURIComponent(part.slice(index + 1));
  }
  return '';
}

function sign(value) {
  return crypto.createHmac('sha256', env('ADMIN_SESSION_SECRET')).update(value).digest('base64url');
}

function createSessionCookie(userId) {
  const now = Math.floor(Date.now() / 1000);
  const payload = Buffer.from(JSON.stringify({ sub: userId, iat: now, exp: now + SESSION_SECONDS, aud: 'laxmi-admin' })).toString('base64url');
  const token = `${payload}.${sign(payload)}`;
  return `${COOKIE_NAME}=${encodeURIComponent(token)}; Path=/; Max-Age=${SESSION_SECONDS}; HttpOnly; Secure; SameSite=Lax`;
}

function clearSessionCookie() {
  return `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax`;
}

function getAdminSession(event) {
  const token = cookieValue(event, COOKIE_NAME);
  if (!token || !token.includes('.')) return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  let expected;
  try { expected = sign(payload); } catch { return null; }
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (data.aud !== 'laxmi-admin' || !data.sub || data.exp <= Math.floor(Date.now() / 1000)) return null;
    if (data.sub !== env('ADMIN_AUTH_USER_ID')) return null;
    return { userId: data.sub, expiresAt: data.exp };
  } catch {
    return null;
  }
}

function getClientIp(event) {
  const value = event.headers?.['x-nf-client-connection-ip'] || event.headers?.['x-forwarded-for'] || 'unknown';
  return String(value).split(',')[0].trim().slice(0, 100) || 'unknown';
}

function hashClientIp(event) {
  return crypto.createHmac('sha256', env('ADMIN_SESSION_SECRET')).update(getClientIp(event)).digest('hex');
}

async function checkAndRecordOtpRequest(event) {
  const db = supabaseAdmin();
  const ipHash = hashClientIp(event);
  const since = new Date(Date.now() - 15 * 60 * 1000).toISOString();
  const { count, error: countError } = await db
    .from('admin_otp_rate_limits')
    .select('id', { count: 'exact', head: true })
    .eq('ip_hash', ipHash)
    .gte('created_at', since);
  if (countError) throw new Error('OTP rate-limit database is not set up. Run database/schema.sql first.');
  const { count: globalCount, error: globalError } = await db
    .from('admin_otp_rate_limits')
    .select('id', { count: 'exact', head: true })
    .gte('created_at', since);
  if (globalError) throw new Error('OTP rate-limit database is not set up. Run database/schema.sql first.');
  if ((count || 0) >= 2 || (globalCount || 0) >= 10) return false;
  const { error: insertError } = await db.from('admin_otp_rate_limits').insert({ ip_hash: ipHash });
  if (insertError) throw new Error('Could not record OTP request. Run database/schema.sql and check database permissions.');
  // Keep this small audit table tidy without exposing client IP addresses.
  await db.from('admin_otp_rate_limits').delete().lt('created_at', new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString());
  return true;
}

module.exports = {
  COOKIE_NAME, reply, env, supabaseAdmin, supabaseAuth, twilioVerify, readBody,
  createSessionCookie, clearSessionCookie, getAdminSession, checkAndRecordOtpRequest
};
