// 文字 → 特徵。訓練（Node）和瀏覽器共用同一份，兩邊算出來的一定相同。
// 做法：字元的 1、2、3 連字，各自雜湊到固定數量的格子裡；不用斷詞，也不用字典。

export const DIM = 8192

/** 去掉空白、標點、符號，全形轉半形、英文轉小寫 */
export function normalize(text) {
  return String(text ?? "")
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]/gu, "")
}

function fnv1a(str) {
  let h = 0x811c9dc5
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

/** 一句話裡的連字（不重複）。兩字、三字連字含句首 ^ 與句尾 $ */
export function grams(norm) {
  const chars = [...norm]
  const out = new Set()
  for (const c of chars) out.add("1" + c)
  const padded = ["^", ...chars, "$"]
  for (let i = 0; i + 1 < padded.length; i++) out.add("2" + padded[i] + padded[i + 1])
  for (let i = 0; i + 2 < padded.length; i++) out.add("3" + padded[i] + padded[i + 1] + padded[i + 2])
  return [...out]
}

/** 不含句首句尾的兩字連字；只有一個字時回傳那個字。教新詞時用來比對 */
export function bigrams(norm) {
  const chars = [...norm]
  if (chars.length === 0) return []
  if (chars.length === 1) return [chars[0]]
  const out = new Set()
  for (let i = 0; i + 1 < chars.length; i++) out.add(chars[i] + chars[i + 1])
  return [...out]
}

/** 回傳有值的格子編號（不重複）。每格的值都是 1/sqrt(格數)，所以只要存編號 */
export function featurize(norm) {
  const set = new Set()
  for (const g of grams(norm)) set.add(fnv1a(g) % DIM)
  return Int32Array.from(set)
}
