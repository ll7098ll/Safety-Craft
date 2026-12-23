import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Vector3 } from 'three';
import { QuestManager } from '../src/gameplay/QuestManager.js';
import { SafetyGauge } from '../src/gameplay/SafetyGauge.js';
import { QuizSystem } from '../src/gameplay/QuizSystem.js';
import { CO_ASSEMBLY, isAtCOAssembly, isInTentArea } from '../src/gameplay/coSafety.js';

const inside = new Vector3(2, 0, -2);
const assembly = new Vector3(CO_ASSEMBLY.x, 0, CO_ASSEMBLY.z);
const nearTent = new Vector3(2, 0, 1);
const unrelated = new Vector3(12, 0, 15);
function fixture() {
  const objects = {
    isHeaterInsideTent: true, isVentOpen: false, coRespondersCleared: false,
    coDetector: { visible: true }, tentHeater: { visible: true },
    coAssemblyMarker: { visible: false },
    strings: Array.from({ length: 4 }, (_, i) => ({ position: new Vector3(i, 0, 0), glowGuard: { visible: false }, stringMesh: {} })),
    materials: { glow: {} }, isCampfireExtinguished: false,
    isOverheatingPanFixed: false, isFoodPackedInCooler: false,
  };
  const gauge = new SafetyGauge();
  const rewards = { xp: 0, coins: 0 };
  const quest = new QuestManager(objects, {}, gauge, {}, {}, {
    addXP(n) { rewards.xp += n; }, addAcorns(n) { rewards.coins += n; }
  });
  const messages = [];
  quest.onNotice = (m, type) => messages.push({ m, type });
  quest.onGuideMessage = (m) => messages.push({ m });
  return { quest, objects, gauge, rewards, messages };
}

test('CO mission from actual preceding interaction rewards only ordered outdoor steps', () => {
  const { quest, objects, gauge, rewards, messages } = fixture();
  quest.currentQuestIndex = 1;
  const item = { id: 'glow_strip', count: 4 };
  for (let i=0; i<4; i++) quest.attachStringGuard(i, item);
  assert.equal(quest.getCurrentQuest().id, 'co_hazard');
  assert.equal(objects.coAssemblyMarker.visible, true);
  assert.match(messages.at(-1).m, /들어가지 말고/);
  const before = gauge.score, xp = rewards.xp, coins = rewards.coins;
  const detector = { id: 'co_detector', count: 1 };
  for (const pos of [inside, nearTent, new Vector3(2, 3, -2)]) {
    const action = quest.checkNearbyInteraction(pos, detector);
    assert.match(action.text, /위험/);
    action.action();
    quest.confirmCOEvacuation(pos); quest.alertCOAdult(pos); quest.reportCOEmergency(pos);
    assert.equal(gauge.score, before);
    assert.equal(quest.coEvacuated, false);
  }
  assert.equal(detector.count, 1);
  assert.equal(quest.checkNearbyInteraction(unrelated, null), null);
  assert.equal(isInTentArea(assembly), false);
  assert.equal(isAtCOAssembly(assembly), true);
  quest.reportCOEmergency(assembly);
  assert.equal(quest.coReported, false);
  quest.checkNearbyInteraction(assembly, null).action();
  assert.equal(quest.coEvacuated, true);
  assert.equal(gauge.score, before);
  quest.reportCOEmergency(assembly);
  assert.equal(quest.coReported, false);
  quest.checkNearbyInteraction(assembly, null).action();
  assert.equal(quest.coAdultAlerted, true);
  assert.equal(gauge.score, before);
  quest.reportCOEmergency(inside);
  assert.equal(quest.coReported, false);
  assert.match(quest.checkNearbyInteraction(assembly, null).text, /119 모의 신고/);
  quest.checkNearbyInteraction(assembly, null).action();
  assert.equal(gauge.score, before + 20);
  assert.equal(rewards.xp, xp + 100);
  assert.equal(rewards.coins, coins + 60);
  assert.equal(quest.getCurrentQuest().id, 'bbq_safety');
  assert.ok(quest.quests[2].steps.every(s => s.startsWith('✅')));
  assert.equal(objects.coRespondersCleared, true);
  assert.equal(objects.tentHeater.visible, false);
  assert.equal(objects.coAssemblyMarker.visible, false);
  quest.reportCOEmergency(assembly);
  assert.equal(gauge.score, before + 20);
  assert.match(messages.at(-1).m, /구조대가 안전하다고 할 때까지/);
});

test('CO warning applies only near hazard, detector and vent do not lower CO danger', () => {
  const { gauge, objects } = fixture();
  gauge.update(1, assembly, objects);
  assert.equal(gauge.coExposed, false);
  assert.equal(gauge.coDanger, 85);
  gauge.update(1, inside, objects);
  assert.equal(gauge.coDanger, 100);
  assert.equal(gauge.coExposed, true);
  objects.isVentOpen = true;
  objects.coDetector.visible = true;
  objects.isHeaterInsideTent = false;
  gauge.update(1, assembly, objects);
  assert.equal(gauge.coDanger, 100);
  assert.equal(gauge.coExposed, false);
  objects.coRespondersCleared = true;
  gauge.update(1, assembly, objects);
  assert.equal(gauge.coDanger, 0);
});

test('quiz teaches both prevention and emergency evacuation', () => {
  const quiz = new QuizSystem();
  assert.equal(quiz.answer(0).correct, false);
  assert.equal(quiz.answer(1).correct, true);
  quiz.nextQuestion();
  assert.match(quiz.getCurrentQuestion().question, /경보/);
  assert.equal(quiz.answer(0).correct, false);
  const right = quiz.answer(1);
  assert.equal(right.correct, true);
  assert.match(right.explanation, /119/);
  assert.match(right.explanation, /가스를 없애지 못해요/);
});
