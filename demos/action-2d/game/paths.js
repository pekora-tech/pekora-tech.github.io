// 素材根目錄。預設是 game/ 的上一層 assets/：用 serve.mjs（網址 /game/play.html）或任何靜態主機、任何子路徑都通。
// 靜態展示版（export_static.py 輸出）的入口頁在 game/ 外面，會在載入前設 window.ASSET_BASE = './assets/'。
export const ASSET_BASE = new URL(globalThis.ASSET_BASE || '../assets/', document.baseURI).href;
