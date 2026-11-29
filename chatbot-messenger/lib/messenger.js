// Làm việc với Facebook Messenger (Graph API).
import crypto from "node:crypto";

const GRAPH = `https://graph.facebook.com/${process.env.GRAPH_VERSION || "v23.0"}`;
const TOKEN = () => process.env.PAGE_ACCESS_TOKEN;

// Ký hiệu cuối mỗi tin bot gửi. Nhờ nó, bot biết tin nào do NGƯỜI THẬT
// (anh hoặc nhân viên) trả lời từ hộp thư Fanpage để tự im lặng nhường lời.
export const BOT_TAG = process.env.BOT_TAG ?? "🤖";

/** Kiểm tra chữ ký X-Hub-Signature-256 để chắc chắn tin đến từ Facebook. */
export function chuKyHopLe(rawBody, header) {
  const secret = process.env.FB_APP_SECRET;
  if (!secret) return true; // chưa cài App Secret thì bỏ qua kiểm tra
  if (!header || !header.startsWith("sha256=")) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  const a = Buffer.from(header.slice(7));
  const b = Buffer.from(expected);
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

async function goiApi(path, body) {
  const res = await fetch(`${GRAPH}${path}?access_token=${encodeURIComponent(TOKEN())}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) console.error("Lỗi Graph API", path, res.status, await res.text());
  return res;
}

export const dangGo = (psid) =>
  goiApi("/me/messages", { recipient: { id: psid }, sender_action: "typing_on" });

export const daXem = (psid) =>
  goiApi("/me/messages", { recipient: { id: psid }, sender_action: "mark_seen" });

/** Gửi tin chữ (tự cắt nếu dài hơn giới hạn 2000 ký tự của Messenger). */
export async function guiTin(psid, text) {
  const full = BOT_TAG ? `${text} ${BOT_TAG}` : text;
  for (const part of catDoan(full, 1900)) {
    await goiApi("/me/messages", {
      recipient: { id: psid },
      messaging_type: "RESPONSE",
      message: { text: part },
    });
  }
}

/** Gửi file (ví dụ catalogue PDF) theo đường link công khai. */
export const guiFile = (psid, url) =>
  goiApi("/me/messages", {
    recipient: { id: psid },
    messaging_type: "RESPONSE",
    message: { attachment: { type: "file", payload: { url, is_reusable: true } } },
  });

/**
 * Lấy các tin gần nhất của cuộc trò chuyện với khách này, để bot nhớ ngữ cảnh.
 * Trả về { history, nguoiThatVuaTraLoi }.
 */
export async function layLichSu(psid, pageId, boQuaMid, gioiHan = 16) {
  const url =
    `${GRAPH}/me/conversations?platform=messenger&user_id=${psid}` +
    `&fields=messages.limit(${gioiHan}){id,message,from,created_time}` +
    `&access_token=${encodeURIComponent(TOKEN())}`;
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
    const data = await res.json();
    const msgs = data?.data?.[0]?.messages?.data ?? [];
    const pauseMs = Number(process.env.PAUSE_HOURS ?? 6) * 3600 * 1000;
    let nguoiThatVuaTraLoi = false;
    const history = [];
    for (const m of msgs.reverse()) { // cũ → mới
      if (m.id === boQuaMid) continue;
      const tuPage = m.from?.id === pageId;
      const text = (m.message || "").trim();
      if (tuPage && text && BOT_TAG && !text.includes(BOT_TAG)) {
        if (Date.now() - new Date(m.created_time).getTime() < pauseMs) nguoiThatVuaTraLoi = true;
      }
      const clean = BOT_TAG ? text.replaceAll(BOT_TAG, "").trim() : text;
      history.push({ role: tuPage ? "assistant" : "user", content: clean });
    }
    return { history, nguoiThatVuaTraLoi };
  } catch (e) {
    console.error("Không lấy được lịch sử chat:", e.message);
    return { history: [], nguoiThatVuaTraLoi: false };
  }
}

function catDoan(text, max) {
  const parts = [];
  let rest = text;
  while (rest.length > max) {
    let cut = rest.lastIndexOf("\n", max);
    if (cut < max / 2) cut = rest.lastIndexOf(" ", max);
    if (cut < max / 2) cut = max;
    parts.push(rest.slice(0, cut).trim());
    rest = rest.slice(cut).trim();
  }
  if (rest) parts.push(rest);
  return parts;
}
