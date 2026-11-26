// netlify/functions/keep-alive.js
// Scheduled once a day. Supabase's free plan pauses a project after about a
// week without activity; this sends one tiny database query (the same
// "is this mobile free?" check the sign-up form uses) so the project stays
// awake. It reads nothing private and changes nothing.

export default async () => {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const anon = process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
  if (!url || !anon) {
    console.error("keep-alive: Supabase URL or anon key not set");
    return new Response("not configured", { status: 500 });
  }
  try {
    const res = await fetch(`${url}/rest/v1/rpc/phone_available`, {
      method: "POST",
      headers: { apikey: anon, Authorization: `Bearer ${anon}`, "Content-Type": "application/json" },
      body: JSON.stringify({ p: "+910000000000" }),
    });
    console.log(`keep-alive: Supabase answered ${res.status}`);
    return new Response(`Supabase ${res.status}`, { status: res.ok ? 200 : 502 });
  } catch (e) {
    console.error("keep-alive: could not reach Supabase —", e.message);
    return new Response("unreachable", { status: 502 });
  }
};

export const config = { schedule: "@daily" };
