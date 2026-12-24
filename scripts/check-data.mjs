// Checks that every short lesson is complete, bilingual and has a real result.
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { levels, readExplain, shapeSection } from "../src/content/data/index.js";
import { dataSections } from "../src/content/data/sections.js";
const outputs = JSON.parse(readFileSync("src/content/data/outputs.json", "utf8"));
const bangla = /[\u0980-\u09ff]/;
let total = 0, explained = 0;
const problems = [];
for (const s of dataSections) {
  const raw = (await import(`../src/content/data/${s.id}.js`)).default;
  const lessons = shapeSection(s.id, raw, outputs);
  assert.equal(lessons.length, s.count, s.id + " count");
  if (existsSync(`src/content/data/explain/${s.id}.txt`))
    for (const [i, { topic, steps }] of Object.entries(readExplain(readFileSync(`src/content/data/explain/${s.id}.txt`, "utf8")))) {
      const lesson = lessons.find((l) => l.n === +i);
      assert.ok(lesson, `${s.id} explain ${+i + 1}: no such lesson`);
      const flat = (t) => t.replace(/\s+/g, " ").trim();
      for (const x of topic) assert.ok(x.en && !bangla.test(x.en) && bangla.test(x.bn), `${s.id} ${+i + 1}: topic needs English and Bangla: ${x.en}`);
      for (const x of steps) {
        for (const line of x.code.split("\n"))
          if (!flat([lesson.code, ...lesson.formulas.map((f) => f.formula), ...(lesson.steps || [])].join("\n")).includes(flat(line))) problems.push(`${s.id} ${+i + 1}: this code is not in the lesson: ${line}`);
        assert.ok(x.en && !bangla.test(x.en) && bangla.test(x.bn), `${s.id} ${+i + 1}: needs English and Bangla: ${x.code}`);
      }
      explained++;
    }
  for (const [level] of levels.slice(0, 4)) assert.ok(lessons.filter((l) => l.level === level).length >= 4, `${s.id} ${level}`);
  assert.equal(new Set(lessons.map((l) => l.id)).size, lessons.length, s.id + " repeated number");
  assert.equal(new Set(lessons.map((l) => l.title)).size, lessons.length, s.id + " repeated title");
  for (const l of lessons) {
    for (const k of ["en", "storyEn", "mistakeEn", "askEn", "answerEn"]) {
      assert.ok(l[k], `${l.id} ${k}`);
      assert.ok(!bangla.test(l[k].replace(/'[^']*'/g, "")), // a quoted Bangla word is fine
        `${l.id} ${k} has Bangla`);
    }
    for (const k of ["bn", "storyBn", "mistakeBn"]) assert.match(l[k], bangla, `${l.id} ${k}`);
    if (l.canRun || l.canRunJs || l.check) assert.ok(l.output || l.image, l.id + " needs a real output");
    if (l.live === "react" || l.live === "angular") assert.ok(l.compiled, l.id + " needs compiling: see scripts/run-web-code.mjs and run-angular-code.mjs");
    if (l.image) assert.ok(existsSync("public" + l.image), l.image);
    for (const f of l.formulas) assert.ok(f.value !== undefined && f.value !== null, `${l.id} ${f.cell}`);
    if (l.steps) assert.equal(l.steps.length, l.stepsBn.length, l.id);
    assert.ok(l.code || l.grid || l.steps, l.id + " is empty");
  }
  for (const { id, extra: x } of lessons.filter((l) => l.extra)) {
    assert.ok(x.title.includes(" · ") && x.code && x.en && !bangla.test(x.en) && bangla.test(x.bn), id + " more");
    if (x.check) assert.ok(x.output, id + " more needs a real output");
    assert.ok(x.steps.length >= 2, id + " more needs explained lines");
    for (const [code, en, bn] of x.steps) {
      if (!x.code.replace(/\s+/g, " ").includes(code.replace(/\s+/g, " ").trim())) problems.push(`${id} more: this code is not in it: ${code}`);
      assert.ok(en && !bangla.test(en) && bangla.test(bn), `${id} more needs English and Bangla: ${code}`);
    }
  }
  total += lessons.length;
}
// Every section where people learn must have a real project.
const { projectMap } = await import("../src/content/projectMap.js");
for (const [hash, [id, index, title]] of Object.entries(projectMap))
  if (!id.startsWith("lesson/")) {
    const raw = (await import(`../src/content/data/${id}.js`)).default;
    assert.equal(shapeSection(id, raw, outputs).find((l) => l.n === index).title, title, hash + " points to another lesson");
  }
assert.deepEqual(problems, []);
console.log(`PASS: ${total} short lessons in ${dataSections.length} sections, all bilingual with real results. ${explained} have the code explained.`);
