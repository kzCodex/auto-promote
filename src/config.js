import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const currentFile = fileURLToPath(import.meta.url);
const currentDirectory = path.dirname(currentFile);

const projectRoot = path.resolve(currentDirectory, "..");
const configPath = path.join(projectRoot, "data", "config.json");
const idsPath = path.join(projectRoot, "data", "channel_ids.txt");
const messagePath = path.join(projectRoot, "data", "msg.txt");

export async function readConfig() {
  const content = await readFile(configPath, "utf8");

  let config;

  try {
    config = JSON.parse(content);
  } catch {
    throw new Error("ไฟล์ config.json มีรูปแบบ JSON ไม่ถูกต้อง");
  }

  validateConfig(config);

  return config;
}

export async function readIds() {
  const content = await readFile(idsPath, "utf8");

  const ids = content
    .split(/\r?\n/)
    .map((id) => id.trim())
    .filter((id) => id.length > 0);

  // ลบ ID ที่ซ้ำกัน
  return [...new Set(ids)];
}

export async function readMessage() {
  const message = await readFile(messagePath, "utf8");

  if (message.length === 0) {
    throw new Error("ไฟล์ msg.txt ต้องมีข้อความอย่างน้อย 1 ตัวอักษร");
  }

  return message;
}

function validateConfig(config) {
  if (
    typeof config.token !== "string" ||
    config.token.length === 0
  ) {
    throw new Error("กรุณากำหนด token");
  }

  if (
    typeof config.intervalMinutes !== "number" ||
    config.intervalMinutes <= 0
  ) {
    throw new Error("intervalMinutes ต้องเป็นตัวเลขที่มากกว่า 0");
  }

  if (
    typeof config.requestDelayMs !== "number" ||
    config.requestDelayMs < 0
  ) {
    throw new Error("requestDelayMs ต้องเป็นตัวเลขตั้งแต่ 0 ขึ้นไป");
  }

  if (
    typeof config.timeoutMs !== "number" ||
    config.timeoutMs <= 0
  ) {
    throw new Error("timeoutMs ต้องเป็นตัวเลขที่มากกว่า 0");
  }
}
