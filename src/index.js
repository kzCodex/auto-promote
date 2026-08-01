import { Scheduler } from "./scheduler.js";
import { log, showBanner } from "./cli.js";

const scheduler = new Scheduler();

showBanner();

process.on("SIGINT", () => {
  log.warning("กำลังปิดโปรแกรม...");
  scheduler.stop();
  process.exit(0);
});

process.on("SIGTERM", () => {
  scheduler.stop();
  process.exit(0);
});

await scheduler.start();
