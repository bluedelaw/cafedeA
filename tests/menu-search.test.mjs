import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { test } from "node:test"
import { menuMatches, suggestedCategory } from "../lib/menu-search.ts"

const data = JSON.parse(readFileSync(new URL("../public/menu.json", import.meta.url), "utf8"))
test("Cantonese alias finds the three baked pork chop variants", () => {
  const matches = Object.values(data).flatMap(c => c.sections || []).flatMap(s => s.items || []).filter(i => menuMatches([i.chineseName, i.name].join(" "), "焗豬扒飯"))
  assert.ok(matches.some(i => String(i.id) === "141"))
  assert.ok(matches.some(i => String(i.id) === "510"))
  assert.ok(matches.some(i => String(i.id) === "481"))
})
test("search normalizes punctuation, capitalization and keyword order", () => {
  assert.equal(menuMatches("B.B.Q Pork 叉燒", "char siu"), true)
  assert.equal(menuMatches("Pork Chop on Rice", "rice pork"), true)
  assert.equal(menuMatches("Hot Milk Tea", "奶茶"), true)
  assert.equal(menuMatches("123", "23"), false)
  assert.equal(menuMatches("Pork Chop", "salmon"), false)
})
test("published meal period boundaries", () => {
  assert.equal(suggestedCategory(480), "breakfast")
  assert.equal(suggestedCategory(660), "lunch")
  assert.equal(suggestedCategory(870), "afternoon-tea")
  assert.equal(suggestedCategory(1050), "dinner")
  assert.equal(suggestedCategory(1320), "breakfast")
})
