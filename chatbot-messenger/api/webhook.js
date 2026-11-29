// Địa chỉ Facebook gọi tới mỗi khi khách nhắn tin cho Fanpage.
// Trên Vercel, file này chạy ở: https://<ten-du-an>.vercel.app/api/webhook
import { soanTraLoi } from "../lib/bot.js";
import { chuKyHopLe, dangGo, daXem, guiTin, guiFile, layLichSu } from "../lib/messenger.js";

const LOI_CHAO =
  "Dạ Máy Nâng Kính Hà Thành xin chào anh/chị! Em có thể tư vấn giá bán, giá thuê, thông số các dòng máy DVL500, AVL500, DVL1000 PRO, ARVL500 và gửi catalogue. Anh/chị đang cần thuê hay mua máy ạ?";

// Bước xác minh khi bấm "Verify and save" trong trang Meta for Developers.
export function GET(request) {
  const p = new URL(request.url).searchParams;
  if (p.get("hub.mode") === "subscribe" && p.get("hub.verify_token") === process.env.VERIFY_TOKEN) {
    return new Response(p.get("hub.challenge"), { status: 200 });
  }
  return new Response("Sai VERIFY_TOKEN", { status: 403 });
}

export async function POST(request) {
  const raw = await request.text();
  if (!chuKyHopLe(raw, request.headers.get("x-hub-signature-256"))) {
    return new Response("Sai chữ ký", { status: 401 });
  }
  const body = JSON.parse(raw);
  if (body.object !== "page") return new Response("bỏ qua", { status: 404 });

  const viec = [];
  for (const entry of body.entry ?? []) {
    for (const ev of entry.messaging ?? []) viec.push(xuLy(entry.id, ev));
  }
  await Promise.allSettled(viec);
  return new Response("EVENT_RECEIVED", { status: 200 });
}

async function xuLy(pageId, ev) {
  const psid = ev.sender?.id;
  if (!psid || psid === pageId) return;
  if (ev.message?.is_echo) return; // tin do chính Fanpage gửi đi

  try {
    // Khách bấm nút "Bắt đầu"
    if (ev.postback) {
      await guiTin(psid, LOI_CHAO);
      return;
    }
    if (!ev.message) return;

    let noiDung = ev.message.text?.trim() || "";
    if (!noiDung && ev.message.attachments?.length) {
      const loai = ev.message.attachments.map((a) => a.type).join(", ");
      noiDung = `(Khách gửi ${loai}, không có chữ)`;
    }
    if (!noiDung) return;

    await daXem(psid);
    const { history, nguoiThatVuaTraLoi } = await layLichSu(psid, pageId, ev.message.mid);
    if (nguoiThatVuaTraLoi) {
      console.log("Nhân viên đang chat trực tiếp với khách", psid, "→ bot im lặng");
      return;
    }
    await dangGo(psid);

    history.push({ role: "user", content: noiDung });
    const { text, sendCatalogue } = await soanTraLoi(history);
    if (text) await guiTin(psid, text);
    if (sendCatalogue) {
      const url = process.env.CATALOGUE_URL || `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL}/catalogue-may-nang-kinh-ha-thanh.pdf`;
      await guiFile(psid, url);
    }
  } catch (e) {
    console.error("Lỗi khi trả lời khách", psid, e);
    await guiTin(psid, "Dạ em đang bận một chút, anh/chị vui lòng để lại số điện thoại hoặc gọi hotline 0911.114.992 – 0886.808.388 để được hỗ trợ ngay ạ.").catch(() => {});
  }
}
