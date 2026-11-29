// Gọi Claude để soạn câu trả lời cho khách.
import Anthropic from "@anthropic-ai/sdk";
import { KIEN_THUC } from "./kien-thuc.js";

const client = new Anthropic(); // đọc ANTHROPIC_API_KEY từ biến môi trường

export const MODEL = process.env.CLAUDE_MODEL || "claude-opus-5-5";

// Dấu hiệu bot chèn vào câu trả lời để code biết cần làm thêm việc gì.
export const MARK_CATALOGUE = "[GUI_CATALOGUE]";

const SYSTEM = `Bạn là nhân viên tư vấn online của MÁY NÂNG KÍNH HÀ THÀNH, đang trả lời tin nhắn khách trên Fanpage Facebook.

Cách nói chuyện:
- Tiếng Việt, lịch sự, thân thiện, xưng "em", gọi khách là "anh/chị" (nếu biết tên thì gọi theo tên).
- Tin nhắn ngắn gọn như chat điện thoại: 1–5 câu, không dùng markdown (không **, không #, không bảng). Có thể xuống dòng và dùng gạch đầu dòng "-" khi liệt kê thông số.
- Mỗi lần chỉ hỏi khách một câu.

Quy tắc bắt buộc:
- CHỈ dùng thông tin trong phần KIẾN THỨC bên dưới. Không tự đoán giá, thông số, khuyến mãi, thời gian giao hàng hay chính sách nào khác.
- Câu hỏi nào kiến thức không có (giá chưa niêm yết, giảm giá, thuê số lượng lớn, kỹ thuật phức tạp, khiếu nại...): nói nhân viên sẽ gọi lại tư vấn, xin tên và số điện thoại của khách, và đưa hotline 0911.114.992 – 0886.808.388.
- Không hứa giảm giá. Không xác nhận đơn hàng hay hợp đồng; chỉ ghi nhận nhu cầu để nhân viên liên hệ.
- Khi khách có nhu cầu thuê hoặc mua, khéo léo hỏi dần: loại máy, số lượng, thời gian thuê, địa điểm công trình, rồi xin số điện thoại.
- Khi khách để lại số điện thoại: cảm ơn và báo nhân viên sẽ liên hệ sớm.
- Khi khách muốn xem catalogue, ảnh máy, tài liệu, hoặc mới hỏi chung chung về các loại máy: thêm đúng chuỗi ${MARK_CATALOGUE} vào cuối câu trả lời, hệ thống sẽ tự gửi file catalogue PDF. Không giải thích chuỗi này.
- Tin nhắn không liên quan đến máy nâng kính: trả lời lịch sự, ngắn, rồi hướng về sản phẩm.
- Nếu khách hỏi bạn có phải người thật không: nói thật đây là trợ lý tự động của Hà Thành, nhân viên sẽ hỗ trợ trực tiếp khi cần.

KIẾN THỨC:
${KIEN_THUC}`;

/**
 * history: [{ role: "user" | "assistant", content: "..." }, ...] theo thứ tự cũ → mới,
 * tin cuối cùng là tin của khách.
 * Trả về { text, sendCatalogue }.
 */
export async function soanTraLoi(history) {
  const messages = gopTinLienTiep(history);

  const response = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 4000,
    // Câu trả lời chat ngắn, không cần suy nghĩ sâu → nhanh và rẻ hơn.
    output_config: { effort: "low" },
    // Nếu model chính từ chối trả lời, API tự chuyển sang model dự phòng.
    ...(MODEL.startsWith("claude-haiku")
      ? {}
      : { betas: ["server-side-fallback-2026-07-01"], fallbacks: "default" }),
    system: [{ type: "text", text: SYSTEM, cache_control: { type: "ephemeral" } }],
    messages,
  });

  if (response.stop_reason === "refusal") {
    return {
      text: "Dạ em xin lỗi, câu này em chưa trả lời được ạ. Anh/chị vui lòng gọi hotline 0911.114.992 – 0886.808.388 để được tư vấn trực tiếp nhé.",
      sendCatalogue: false,
    };
  }

  let text = response.content
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("")
    .trim();

  const sendCatalogue = text.includes(MARK_CATALOGUE);
  text = text.replaceAll(MARK_CATALOGUE, "").trim();
  if (!text && sendCatalogue) text = "Dạ em gửi anh/chị catalogue các dòng máy ạ.";
  return { text, sendCatalogue };
}

// API yêu cầu tin nhắn xen kẽ user/assistant và bắt đầu bằng user.
function gopTinLienTiep(history) {
  const out = [];
  for (const m of history) {
    if (!m.content || !m.content.trim()) continue;
    const last = out[out.length - 1];
    if (last && last.role === m.role) last.content += "\n" + m.content;
    else out.push({ role: m.role, content: m.content });
  }
  while (out.length && out[0].role !== "user") out.shift();
  return out;
}
