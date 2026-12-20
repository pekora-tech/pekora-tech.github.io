// 被別的頁面用 iframe 嵌入時，標在 <html> 上，樣式用來收掉重複的標題
if (window.self !== window.top) document.documentElement.classList.add("is-embed")
