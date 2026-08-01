const color = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  cyan: "\x1b[96m",
  green: "\x1b[92m",
  yellow: "\x1b[93m",
  red: "\x1b[91m",
  gray: "\x1b[90m"
};

function paint(value, ...styles) {
  return `${styles.join("")}${value}${color.reset}`;
}

export function showBanner() {
  const banner = String.raw`
 ______     __  __     ______   ______     ______   ______     ______     __    __     ______     ______   ______    
/\  __ \   /\ \/\ \   /\__  _\ /\  __ \   /\  == \ /\  == \   /\  __ \   /\ "-./  \   /\  __ \   /\__  _\ /\  ___\   
\ \  __ \  \ \ \_\ \  \/_/\ \/ \ \ \/\ \  \ \  _-/ \ \  __<   \ \ \/\ \  \ \ \-./\ \  \ \ \/\ \  \/_/\ \/ \ \  __\   
 \ \_\ \_\  \ \_____\    \ \_\  \ \_____\  \ \_\    \ \_\ \_\  \ \_____\  \ \_\ \ \_\  \ \_____\    \ \_\  \ \_____\ 
  \/_/\/_/   \/_____/     \/_/   \/_____/   \/_/     \/_/ /_/   \/_____/   \/_/  \/_/   \/_____/     \/_/   \/_____/ 
                                                                                                                      `;

  console.log(paint(banner, color.bold, color.cyan));
  console.log(paint("          Discord Auto Promotion Scheduler", color.dim));
  console.log(paint("─".repeat(58), color.gray));
}

export const log = {
  info(message) {
    console.log(`${paint("●", color.cyan)} ${message}`);
  },
  success(message) {
    console.log(`${paint("✔ SUCCESS", color.bold, color.green)}  ${message}`);
  },
  warning(message) {
    console.log(`${paint("⚠ WARNING", color.bold, color.yellow)}  ${message}`);
  },
  error(message) {
    console.error(`${paint("✖ FAILED", color.bold, color.red)}   ${message}`);
  },
  section(title) {
    console.log(`\n${paint(`── ${title} ${"─".repeat(Math.max(0, 51 - title.length))}`, color.bold, color.cyan)}`);
  },
  muted(message) {
    console.log(paint(`  ${message}`, color.gray));
  }
};
