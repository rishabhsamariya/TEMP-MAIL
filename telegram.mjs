const API_URL = "https://fluffy-spork-kappa.vercel.app/api";

async function tg(method, payload) {
  const token = process.env.BOT_TOKEN;
  if (!token) throw new Error("Missing BOT_TOKEN");
  const r = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST", headers: {"content-type":"application/json"}, body: JSON.stringify(payload)
  });
  return r.json();
}
function findEmails(x, out = []) {
  if (typeof x === "string") {
    out.push(...(x.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi) || []));
  } else if (Array.isArray(x)) x.forEach(v => findEmails(v, out));
  else if (x && typeof x === "object") Object.values(x).forEach(v => findEmails(v, out));
  return [...new Set(out)];
}
async function createEmail(name) {
  const u = new URL(API_URL);
  u.searchParams.set("name", name);
  u.searchParams.set("count", "1");
  const r = await fetch(u);
  const raw = await r.text();
  if (!r.ok) throw new Error(`API HTTP ${r.status}: ${raw.slice(0,250)}`);
  let data;
  try { data = JSON.parse(raw); } catch { data = raw; }
  return { data, emails: findEmails(data) };
}
const kb = {keyboard: [[{text:"📧 Generate Email"},{text:"🎲 Random Email"}],[{text:"ℹ️ Help"}]], resize_keyboard:true};
async function say(chat_id, text, reply_markup) {
  return tg("sendMessage", {chat_id, text, ...(reply_markup ? {reply_markup} : {})});
}
export default async (request) => {
  if (request.method !== "POST") return new Response("TempMail Telegram webhook is running.", {status:200});
  const secret = process.env.WEBHOOK_SECRET;
  if (secret && request.headers.get("x-telegram-bot-api-secret-token") !== secret)
    return new Response("Unauthorized", {status:401});
  let update;
  try { update = await request.json(); } catch { return new Response("Bad JSON",{status:400}); }
  const m = update.message;
  if (!m?.chat?.id) return new Response("OK");
  const chat_id = m.chat.id, input = (m.text || "").trim();
  try {
    if (input === "/start") {
      await say(chat_id, "👋 Welcome to TempMail Bot!\\n\\nUse the buttons to generate a temporary email.\\n\\n⚠️ Do not use temporary email for banking, personal, or sensitive accounts.", kb);
    } else if (input === "ℹ️ Help" || input === "/help") {
      await say(chat_id, "📧 Generate Email creates an address using the connected API.\\n🎲 Random Email creates one with a random name.\\n\\nInbox/OTP reading is not included because its API endpoint is not confirmed.");
    } else if (["📧 Generate Email","/generate","🎲 Random Email","/random"].includes(input)) {
      const random = input.includes("Random") || input === "/random";
      const name = random ? `mail${Math.random().toString(36).slice(2,10)}` : `user${Date.now().toString().slice(-8)}`;
      await say(chat_id, "⏳ Generating email...");
      const result = await createEmail(name);
      if (result.emails.length) await say(chat_id, "✅ Your temporary email:\\n\\n" + result.emails.join("\\n"));
      else await say(chat_id, "⚠️ API responded, but no email address was detected. API response:\\n" + JSON.stringify(result.data).slice(0,2500));
    } else {
      await say(chat_id, "Use the buttons below or send /start.", kb);
    }
  } catch (e) {
    console.error(e);
    await say(chat_id, "❌ Something went wrong. Check the Netlify function logs or try again later.");
  }
  return new Response("OK", {status:200});
};
