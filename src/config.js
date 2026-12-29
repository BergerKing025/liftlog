// Supabase project for accounts and sync. The publishable (anon) key is
// meant to be public: row-level security in supabase/schema.sql keeps each
// account to its own data. Never put the service_role / secret key here.
export const SUPABASE_URL = "https://uekcjenucjvcgkxpjnsr.supabase.co";
export const SUPABASE_KEY = "sb_publishable_RCdXqOdiEyzn38vo5E9vtA_i67VAdGD";

// Sign-in buttons. Turn one on once its provider is set up in Supabase.
// Apple needs the paid Apple Developer Program.
// Sign-in emails have a 6-digit code only once custom email (SMTP) is set
// up in Supabase; the built-in email only has a link.
export const EMAIL_CODES = false;

export const SIGN_IN_GOOGLE = false;
export const SIGN_IN_APPLE = false;

// Where Google and Apple send the iPhone app back to after sign-in. Also
// registered as a URL type in ios/App/App/Info.plist.
export const NATIVE_REDIRECT =
  "io.github.bergerking025.liftlog://login-callback";
