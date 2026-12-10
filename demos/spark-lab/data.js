/* Spark Lab — 內建的玩具資料（全部由模板合成，頁面上可以自己改）
 *   buildCorpus()  語言模型用：符合 `[lab] <type>: <summary>` 規範的單行 commit 訊息
 *   buildIntents() 觸發器用：「意圖 | 句子」
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SparkData = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, r) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  const COMMITS = {
    feat: [['新增', '加入', '支援', '實作'], ['登入頁面', '使用者設定', '深色模式', '搜尋功能', '匯出 CSV', '通知中心', '權限管理', '檔案上傳', '快捷鍵', '多語系']],
    fix: [['修正', '修復', '解決'], ['登入失敗的問題', '記憶體洩漏', '按鈕無反應的問題', '時區錯誤', '分頁計算錯誤', '快取失效的問題', '空值造成的崩潰', '排版跑版', '重複送出的問題', '編碼亂碼']],
    docs: [['更新', '補充', '修訂'], ['README', '安裝說明', 'API 文件', '架構圖', '貢獻指南', '訓練流程說明']],
    refactor: [['重構', '整理', '拆分', '簡化'], ['attention 模組', '訓練迴圈', '資料載入', '設定檔讀取', '路由邏輯', '匯出工具']],
    test: [['新增', '補上'], ['登入流程的單元測試', 'tokenizer 的測試案例', '匯出工具的單元測試', '權限管理的測試案例', '訓練迴圈的單元測試']],
    chore: [['升級', '調整', '移除'], ['相依套件', 'CI 設定', 'lint 規則', '建置腳本', '過期的設定']],
    perf: [['加快', '優化', '改善'], ['推論速度', '載入時間', '記憶體用量', '查詢效能', '訓練速度']],
  };

  function buildCorpus(seed) {
    const lines = [];
    for (const [type, [verbs, objs]] of Object.entries(COMMITS))
      for (const v of verbs) for (const o of objs) lines.push(`[lab] ${type}: ${v}${o}`);
    return shuffle(lines, rng(seed || 1)).join('\n');
  }

  const INTENTS = [
    { id: 'commit', name: '提交', hint: '該 commit 了', trigger: true },
    { id: 'test', name: '跑測試', hint: '想先驗證', trigger: true },
    { id: 'help', name: '求助', hint: '卡住了', trigger: true },
    { id: 'none', name: '繼續工作', hint: '不觸發', trigger: false },
  ];

  const TEMPLATES = {
    commit: {
      lead: ['', '好了，', '搞定，', 'OK ', '改完了，', '沒問題了，', '測試都過了，', '這樣可以了，', '完成，', 'done, ', 'looks good, ', 'all green, '],
      core: ['幫我 commit', '可以提交了', '提交吧', 'commit 吧', '送出 commit', '推上去', 'push 上去', '可以 push 了', '收工提交', '存檔提交', 'commit it', 'ship it', 'ready to commit', "let's commit", 'push it'],
      tail: ['', '。', '！', ' 謝謝'],
    },
    test: {
      lead: ['', '先', '幫我', '等等，', '改好了，', '提交前', '保險起見', 'please ', 'can you ', '那就'],
      core: ['跑一下測試', '跑測試', '跑 test', '跑單元測試', '驗證一下', '測一下有沒有壞', '跑 unit test 看看', '檢查測試有沒有過', 'run the tests', 'run tests', 'run unit tests', '重跑一次測試', '跑 CI 看看'],
      tail: ['', '。', '？', ' 好嗎', ' 看看'],
    },
    help: {
      lead: ['', '奇怪，', '欸，', '救命，', '卡住了，', '我看不懂，', 'hmm, ', 'help, ', '請問'],
      core: ['這個錯誤是什麼意思', '為什麼會壞掉', '為什麼跑不起來', '這個 bug 怎麼修', '這段在做什麼', '怎麼會這樣', '這裡為什麼報錯', '這個要怎麼解', 'why is this failing', 'what does this error mean', 'how do I fix this', '哪裡寫錯了', '這是什麼問題'],
      tail: ['', '？', '?', '…', ' 啊'],
    },
    none: {
      lead: ['', '等等，', '先', '嗯，', '不對，', '我', 'wait, ', 'hold on, '],
      core: ['還沒好', '再改一下', '還在寫', '這裡再調整一下', '先不要提交', '還不能 commit', '別 commit', '不要 push', '還沒測完', '繼續寫', '再想想', '還差一點', '這個函式還沒寫完', '把變數改個名字', '這行縮排怪怪的', 'not yet', 'still working on it', "don't commit yet", 'let me fix this first', 'not ready to commit', '加個註解', '先把這段搬過去'],
      tail: ['', '。', '…', ' 喔'],
    },
  };

  // 回傳多行文字，每行「意圖 | 句子」
  function buildIntents(seed, perClass) {
    const r = rng(seed || 2), rows = [];
    for (const { id } of INTENTS) {
      const { lead, core, tail } = TEMPLATES[id], all = [];
      for (const l of lead) for (const c of core) for (const t of tail) {
        if (l && c.startsWith(l.trim().slice(-1))) continue; // 避免「先先不要…」
        all.push(l + c + t);
      }
      shuffle(all, r);
      for (const s of all.slice(0, perClass || 90)) rows.push(`${id} | ${s}`);
    }
    return shuffle(rows, r).join('\n');
  }

  function parseIntents(text) {
    const ids = INTENTS.map((i) => i.id), rows = [];
    for (const line of text.split('\n')) {
      const k = line.indexOf('|');
      if (k < 0) continue;
      const label = ids.indexOf(line.slice(0, k).trim()), s = line.slice(k + 1).trim();
      if (label >= 0 && s) rows.push({ label, text: s });
    }
    return rows;
  }

  return { buildCorpus, buildIntents, parseIntents, INTENTS };
});
