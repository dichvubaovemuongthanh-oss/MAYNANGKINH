// Chat thử với bot ngay trên máy tính, không cần Facebook.
// Cách chạy:  ANTHROPIC_API_KEY=sk-ant-... npm run chat-thu
import readline from "node:readline/promises";
import { soanTraLoi, MODEL } from "../lib/bot.js";

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
const history = [];
console.log(`Chat thử bot (model ${MODEL}). Gõ "thoat" để dừng.\n`);
while (true) {
  const q = (await rl.question("Khách: ")).trim();
  if (!q) continue;
  if (q.toLowerCase() === "thoat") break;
  history.push({ role: "user", content: q });
  const { text, sendCatalogue } = await soanTraLoi(history);
  history.push({ role: "assistant", content: text });
  console.log(`\nBot: ${text}${sendCatalogue ? "\n     [gửi kèm file catalogue PDF]" : ""}\n`);
}
rl.close();
