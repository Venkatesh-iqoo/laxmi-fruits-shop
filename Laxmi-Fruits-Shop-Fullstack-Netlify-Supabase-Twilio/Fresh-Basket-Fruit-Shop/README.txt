LAXMI FRUITS SHOP - FRONTEND + BACKEND PACKAGE
==============================================

PROJECT CONTENTS
-----------------
public/                  Website frontend (HTML, CSS, JavaScript, images)
netlify/functions/        Backend functions for admin login, sessions and OTP reset
 database/schema.sql      Supabase SQL needed for OTP request throttling
netlify.toml              Netlify publish + serverless-function settings
package.json              Backend dependency list
BACKEND-SETUP.txt         Full account configuration and publishing guide
.env.example              Names of configuration values only (no real secrets)

QUICK START
-----------
1. Extract this ZIP.
2. Read BACKEND-SETUP.txt from top to bottom.
3. Set up Supabase and Twilio Verify with help from the shop owner / parent or
   guardian. Do not share account passwords, API secrets or tokens in chat.
4. Put the project folder in a GitHub repository and connect that repository to
   the existing Netlify project. The netlify.toml file tells Netlify to publish
   the public/ folder and deploy the netlify/functions/ backend.
5. Add all environment variables in Netlify, then trigger a fresh deploy.

IMPORTANT STATUS
----------------
This package includes the frontend and serverless backend source code. Real SMS
OTP requires valid Supabase and Twilio accounts, database SQL setup and Netlify
environment variables. It is not active until you finish those steps and test it.

Admin login is backed by Supabase Auth. A signed HttpOnly session cookie is
created by the Netlify backend. Password reset sends and checks a real Twilio
Verify SMS OTP for the admin phone number configured on Netlify.

The fruit list, cart and order-to-WhatsApp flow are included. Product edits,
product photos and shop settings are still saved in the current browser's
localStorage; they do not sync to other devices and are not stored in Supabase
in this version. Orders are sent to WhatsApp and are not saved in a cloud order
management database.

PASSWORD NOTE
-------------
The cloud admin account uses Supabase Auth. This package requires passwords of
at least 6 characters. The old browser-only demo password (for example, 1234)
is not the cloud admin password. Create the admin account in Supabase Auth.

Do not upload a real .env file or any secret keys to GitHub. Never put the
Supabase service-role key or Twilio Auth Token in public/ HTML or JavaScript.
