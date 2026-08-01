import { readConfig, readIds, readMessage } from "./config.js";
import { processId } from "./api-service.js";
import { log } from "./cli.js";

function sleep(milliseconds) {
  return new Promise((resolve) => {
    setTimeout(resolve, milliseconds);
  });
}

export class Scheduler {
  constructor() {
    this.isRunning = false;
    this.isProcessing = false;
    this.timer = null;
  }

  async start() {
    if (this.isRunning) {
      log.warning("Scheduler กำลังทำงานอยู่แล้ว");
      return;
    }

    this.isRunning = true;

    log.success("เริ่ม Scheduler แล้ว");

    await this.runAndScheduleNext();
  }

  stop() {
    this.isRunning = false;

    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }

    log.warning("หยุด Scheduler แล้ว");
  }

  async runOnce() {
    if (this.isProcessing) {
      log.warning("มีรอบการทำงานที่ยังไม่เสร็จ");
      return;
    }

    this.isProcessing = true;

    try {
      /*
       * อ่านไฟล์ใหม่ทุกรอบ
       * ผู้ใช้จึงสามารถแก้ config.json หรือ ids.txt
       * แล้วรอบถัดไปจะใช้ค่าใหม่
       */
      const config = await readConfig();
      const ids = await readIds();
      const message = await readMessage();

      if (ids.length === 0) {
        log.warning("ไม่พบ Channel ID ในไฟล์ channel_ids.txt");
        return;
      }

      log.section("เริ่มรอบการทำงาน");
      log.info(`เวลา: ${new Date().toLocaleString("th-TH")}`);
      log.info(`พบทั้งหมด ${ids.length} Channel ID`);

      for (const id of ids) {
        if (!this.isRunning) {
          log.warning("ยกเลิกการประมวลผล");
          break;
        }

        try {
          const result = await processId({
            apiUrl: config.apiUrl,
            token: config.token,
            id,
            content: message,
            timeoutMs: config.timeoutMs
          });

          log.success(`Channel=${id}  HTTP=${result.status}`);
        } catch (error) {
          const message =
            error instanceof Error
              ? error.message
              : "Unknown error";

          log.error(`Channel=${id}  ${message}`);
        }

        if (config.requestDelayMs > 0) {
          await sleep(config.requestDelayMs);
        }
      }

      log.success("จบรอบการทำงาน");
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Unknown error";

      log.error(`เกิดข้อผิดพลาด: ${message}`);
    } finally {
      this.isProcessing = false;
    }
  }

  async runAndScheduleNext() {
    if (!this.isRunning) {
      return;
    }

    await this.runOnce();

    if (!this.isRunning) {
      return;
    }

    try {
      const config = await readConfig();
      const intervalMs = config.intervalMinutes * 60_000;

      const nextRun = new Date(Date.now() + intervalMs);

      log.muted(`รอบถัดไป: ${nextRun.toLocaleString("th-TH")}`);

      this.timer = setTimeout(() => {
        void this.runAndScheduleNext();
      }, intervalMs);
    } catch (error) {
      this.stop();

      log.error(
        error instanceof Error
          ? error.message
          : "อ่านการตั้งค่าไม่สำเร็จ"
      );
    }
  }
}
