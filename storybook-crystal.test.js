const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('./js/candy/storybook-crystal-logic.js');

test('STORYBOOK_SPREADS defines 5 spreads and 10 Arabic kingdoms spanning stages 1..500', () => {
  assert.equal(S.STORYBOOK_SPREADS.length, 5);
  assert.equal(S.ALL_KINGDOMS.length, 10);

  const expectedNames = [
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
  ];
  assert.deepEqual(
    S.ALL_KINGDOMS.map((k) => k.name),
    expectedNames
  );

  for (let i = 0; i < 10; i++) {
    const k = S.ALL_KINGDOMS[i];
    assert.equal(k.id, i + 1);
    assert.equal(k.startStage, i * 50 + 1);
    assert.equal(k.endStage, (i + 1) * 50);
  }

  assert.equal(S.getKingdomForStage(1).id, 1);
  assert.equal(S.getKingdomForStage(50).id, 1);
  assert.equal(S.getKingdomForStage(51).id, 2);
  assert.equal(S.getKingdomForStage(250).id, 5);
  assert.equal(S.getKingdomForStage(451).id, 10);
  assert.equal(S.getKingdomForStage(500).id, 10);

  assert.equal(S.getSpreadIndexForStage(1), 0);
  assert.equal(S.getSpreadIndexForStage(100), 0);
  assert.equal(S.getSpreadIndexForStage(101), 1);
  assert.equal(S.getSpreadIndexForStage(351), 3);
  assert.equal(S.getSpreadIndexForStage(500), 4);

  assert.equal(S.isKingdomUnlocked(1, 1), true);
  assert.equal(S.isKingdomUnlocked(2, 50), false);
  assert.equal(S.isKingdomUnlocked(2, 51), true);
  assert.equal(S.isKingdomUnlocked(10, 451), true);
});

test('decrementGoalImmutable decrements matching goal cleanly without mutating original array', () => {
  const original = [
    { kind: 'collect_color', id: 'pink', target: 10, remaining: 2 },
    { kind: 'obstacle', id: 'ice_cube', target: 4, remaining: 1 },
  ];
  const next1 = S.decrementGoalImmutable(original, 'collect_color', 'pink');
  assert.equal(original[0].remaining, 2);
  assert.equal(next1[0].remaining, 1);
  assert.equal(next1[0].completedNow, false);

  const next2 = S.decrementGoalImmutable(next1, 'collect_color', 'pink');
  assert.equal(next2[0].remaining, 0);
  assert.equal(next2[0].completedNow, true);

  const next3 = S.decrementGoalImmutable(next2, 'collect_color', 'pink');
  assert.equal(next3[0].remaining, 0);
});

test('resolveComboFeedback enforces Candy Crush combo rules (no callout on combo 1)', () => {
  assert.equal(S.resolveComboFeedback(1, null), null);
  assert.equal(S.resolveComboFeedback(0, null), null);

  assert.equal(S.resolveComboFeedback(2, null).wordKey, 'sweet');
  assert.equal(S.resolveComboFeedback(3, null).wordKey, 'tasty');
  assert.equal(S.resolveComboFeedback(4, null).wordKey, 'divine');
  assert.equal(S.resolveComboFeedback(5, null).wordKey, 'legendary');
  assert.equal(S.resolveComboFeedback(8, null).wordKey, 'legendary');

  assert.equal(S.resolveComboFeedback(1, 'double_bomb').wordKey, 'divine');
  assert.equal(S.resolveComboFeedback(1, 'double_color_ball').wordKey, 'legendary');
});
