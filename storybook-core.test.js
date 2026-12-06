const test = require('node:test');
const assert = require('node:assert/strict');
const StorybookCore = require('./js/gameplay/storybook-core.js');

test('STORYBOOK_SPREADS defines 5 spreads and 10 Arabic kingdoms spanning stages 1-500', () => {
  assert.equal(StorybookCore.STORYBOOK_SPREADS.length, 5);
  assert.equal(StorybookCore.ALL_KINGDOMS.length, 10);

  const names = StorybookCore.ALL_KINGDOMS.map((k) => k.nameAr);
  assert.deepEqual(names, [
    'مملكة البهجة',
    'مملكة الآيس كريم',
    'مملكة الشوكولاتة',
    'مملكة الليمون والنعناع',
    'مملكة الكريستال',
    'مملكة الفراولة',
    'مملكة الكراميل',
    'مملكة المارشملو',
    'مملكة التوت الأزرق',
    'مملكة الفشار والحلوى',
  ]);

  assert.equal(StorybookCore.getKingdomForStage(1).id, 1);
  assert.equal(StorybookCore.getKingdomForStage(50).id, 1);
  assert.equal(StorybookCore.getKingdomForStage(51).id, 2);
  assert.equal(StorybookCore.getKingdomForStage(101).nameAr, 'مملكة الشوكولاتة');
  assert.equal(StorybookCore.getKingdomForStage(500).id, 10);
  assert.equal(StorybookCore.getKingdomForStage(500).nameAr, 'مملكة الفشار والحلوى');

  assert.equal(StorybookCore.isKingdomUnlocked(1, 1), true);
  assert.equal(StorybookCore.isKingdomUnlocked(2, 50), false);
  assert.equal(StorybookCore.isKingdomUnlocked(2, 51), true);
  assert.equal(StorybookCore.isKingdomUnlocked(10, 451), true);
});

test('applyGoalProgress updates candy, obstacle, and collectible goals immutably and clamps at 0', () => {
  const initial = [
    { kind: 'collect_color', id: 'red', target: 15, remaining: 2 },
    { kind: 'clear_obstacle', id: 'ice_cube', target: 5, remaining: 1 },
    { kind: 'collect_item', id: 'cherries', target: 2, remaining: 1 },
  ];

  const r1 = StorybookCore.applyGoalProgress(initial, { kind: 'collect_color', id: 'color_red' });
  assert.equal(r1.changed, true);
  assert.notEqual(r1.goals, initial);
  assert.equal(initial[0].remaining, 2);
  assert.equal(r1.goals[0].remaining, 1);

  const r2 = StorybookCore.applyGoalProgress(r1.goals, { kind: 'collect_color', id: 'red' });
  assert.equal(r2.goals[0].remaining, 0);
  assert.equal(r2.newlyCompleted.length, 1);
  assert.equal(r2.newlyCompleted[0].id, 'red');

  const r3 = StorybookCore.applyGoalProgress(r2.goals, { kind: 'clear_obstacle', id: 'ice_cube' });
  assert.equal(r3.goals[1].remaining, 0);

  const r4 = StorybookCore.applyGoalProgress(r3.goals, { kind: 'collect_item', id: 'cherry' });
  assert.equal(r4.goals[2].remaining, 0);

  const r5 = StorybookCore.applyGoalProgress(r4.goals, { kind: 'collect_color', id: 'red' });
  assert.equal(r5.changed, false);
});

test('getComboFeedback enforces Candy Crush rule: zero encouragement/voice on combo 1, escalates from combo 2', () => {
  const c1 = StorybookCore.getComboFeedback(1);
  assert.equal(c1.playMatchPopOnly, true);
  assert.equal(c1.calloutKey, null);
  assert.equal(c1.playComboSound, false);

  const c2 = StorybookCore.getComboFeedback(2);
  assert.equal(c2.playMatchPopOnly, false);
  assert.equal(c2.calloutKey, 'sweet');
  assert.equal(c2.wordAr, 'رائع!');
  assert.equal(c2.playComboSound, true);

  const c3 = StorybookCore.getComboFeedback(3);
  assert.equal(c3.calloutKey, 'tasty');
  assert.equal(c3.wordAr, 'لذيذ!');

  const c4 = StorybookCore.getComboFeedback(4);
  assert.equal(c4.calloutKey, 'delicious');
  assert.equal(c4.wordAr, 'مذهل!');

  const c5 = StorybookCore.getComboFeedback(5);
  assert.equal(c5.calloutKey, 'divine');
  assert.equal(c5.wordAr, 'ملكي!');

  const sp = StorybookCore.getComboFeedback(1, 'double_bomb');
  assert.equal(sp.calloutKey, 'divine');
  assert.equal(sp.playComboSound, true);
});

test('evalQuadraticBezier evaluates endpoints and midpoint accurately for curved reward particles', () => {
  const p0 = { x: 100, y: 500 };
  const p1 = { x: 20, y: 200 };
  const p2 = { x: 300, y: 40 };
  assert.deepEqual(StorybookCore.evalQuadraticBezier(p0, p1, p2, 0), p0);
  assert.deepEqual(StorybookCore.evalQuadraticBezier(p0, p1, p2, 1), p2);
  const mid = StorybookCore.evalQuadraticBezier(p0, p1, p2, 0.5);
  assert.ok(mid.x > 80 && mid.x < 140);
  assert.ok(mid.y > 200 && mid.y < 260);
});
