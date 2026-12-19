'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');
const {
  DEFAULT_METRIC,
  buildLesson,
  buildStructuredCourse,
  createStore,
  evaluateCurriculum,
  serializeMetricHash
} = require('../demo.js');

test('serializeMetricHash adds out and fold only for non-default outcome and split', () => {
  assert.equal(
    serializeMetricHash({ ...DEFAULT_METRIC, outcomeId: 'goals', splitId: 'hash' }),
    'g=40&i=30&c=30&min=270&npos=0&out=goals&fold=hash'
  );
  assert.equal(
    serializeMetricHash({ ...DEFAULT_METRIC, outcomeId: 'dribbles' }),
    'g=40&i=30&c=30&min=270&npos=0&out=dribbles'
  );
  assert.equal(
    serializeMetricHash({ ...DEFAULT_METRIC, splitId: 'hash' }),
    'g=40&i=30&c=30&min=270&npos=0&fold=hash'
  );
  assert.equal(
    serializeMetricHash({ ...DEFAULT_METRIC, outcomeId: 'goals', splitId: 'hash', curriculumIndex: 5 }),
    'g=40&i=30&c=30&min=270&npos=0&out=goals&fold=hash&cur=5'
  );
  assert.equal(serializeMetricHash(DEFAULT_METRIC), 'g=40&i=30&c=30&min=270&npos=0');
});

test('serializeMetricHash normalizes null and invalid enum inputs to defaults', () => {
  assert.equal(serializeMetricHash(null), 'g=0&i=0&c=0&min=0&npos=0');
  assert.equal(serializeMetricHash(undefined), 'g=0&i=0&c=0&min=0&npos=0');
  assert.equal(
    serializeMetricHash({ outcomeId: 'bogus', splitId: 'bogus' }),
    'g=0&i=0&c=0&min=0&npos=0'
  );
});

test('createStore returns no players for null and invalid datasets', () => {
  assert.deepEqual(createStore(null).players, []);
  assert.deepEqual(createStore(undefined).players, []);
  assert.deepEqual(createStore({}).players, []);
  assert.deepEqual(createStore({ players: 'not-an-array' }).players, []);
  assert.deepEqual(createStore('not-a-dataset').players, []);
  assert.deepEqual(createStore(42).players, []);
});

test('buildStructuredCourse falls back to the live exercise when lessons have none', () => {
  const liveExercise = { id: 'live-defenders', title: 'Live title', prompt: 'Live prompt' };
  const view = { spec: { ...DEFAULT_METRIC }, exercise: liveExercise, curriculum: [] };
  const result = buildStructuredCourse(view);
  assert.equal(result.course.id, 'lesson-first');
  assert.deepEqual(result.course.lessons, []);
  assert.deepEqual(result.course.exercises, [
    { lessonId: 'live-defenders', title: 'Live title', prompt: 'Live prompt' }
  ]);
  assert.equal(result.sharedExercise, liveExercise);
});

test('live-exercise fallback skips null lessons and lessons without an exercise', () => {
  const liveExercise = { id: 'live', title: 'Live', prompt: 'Do it live' };
  const curriculum = [null, { id: 'a', title: 'A' }, { id: 'b', title: 'B', exercise: '' }];
  const view = { spec: { ...DEFAULT_METRIC }, exercise: liveExercise, curriculum: curriculum };
  const result = buildStructuredCourse(view);
  assert.equal(result.course.lessons, curriculum);
  assert.deepEqual(result.course.exercises, [
    { lessonId: 'live', title: 'Live', prompt: 'Do it live' }
  ]);
});

test('live-exercise fallback copies undefined fields from a bare exercise object', () => {
  const view = {
    spec: { ...DEFAULT_METRIC },
    exercise: { passed: true, summary: 'done' },
    curriculum: [{ id: 'x', title: 'X' }]
  };
  const result = buildStructuredCourse(view);
  assert.equal(result.course.exercises.length, 1);
  assert.ok('lessonId' in result.course.exercises[0]);
  assert.deepEqual(result.course.exercises[0], {
    lessonId: undefined,
    title: undefined,
    prompt: undefined
  });
});

test('no live-exercise fallback when a lesson already carries an exercise', () => {
  const liveExercise = { id: 'live', title: 'Live', prompt: 'Live prompt' };
  const view = {
    spec: { ...DEFAULT_METRIC },
    exercise: liveExercise,
    curriculum: [{ id: 'x', title: 'X', exercise: 'Do X' }]
  };
  const result = buildStructuredCourse(view);
  assert.deepEqual(result.course.exercises, [{ lessonId: 'x', title: 'X', prompt: 'Do X' }]);
  assert.equal(result.sharedExercise, liveExercise);
});

test('buildStructuredCourse evaluates the curriculum when a derived view loses it', () => {
  const liveExercise = { id: 'live', title: 'Live', prompt: 'Live prompt', passed: false };
  const view = { spec: { ...DEFAULT_METRIC }, exercise: liveExercise };
  let reads = 0;
  Object.defineProperty(view, 'curriculum', {
    get() {
      reads += 1;
      return reads === 1 ? [] : null;
    }
  });
  const result = buildStructuredCourse(view);
  assert.equal(reads, 2);
  assert.equal(result.course.lessons.length, 8);
  assert.equal(result.course.lessons[0].id, 'events');
  assert.equal(result.course.exercises.length, 8);
  assert.equal(result.course.exercises[0].lessonId, 'events');
  assert.equal(result.sharedExercise, liveExercise);
});

test('buildStructuredCourse builds eight lessons from empty raw inputs', () => {
  for (const input of [null, undefined, [], {}]) {
    const result = buildStructuredCourse(input, DEFAULT_METRIC);
    assert.equal(result.course.id, 'lesson-first');
    assert.equal(result.course.lessons.length, 8);
    assert.equal(result.course.lessons[0].id, 'events');
    assert.equal(result.course.lessons[7].id, 'honesty');
    assert.equal(result.course.exercises.length, 8);
    assert.ok(result.sharedExercise && typeof result.sharedExercise === 'object');
  }
});

test('evaluateCurriculum with no context returns eight unpassed lessons', () => {
  for (const context of [undefined, null, {}, { answers: null }]) {
    const lessons = evaluateCurriculum(context);
    assert.equal(lessons.length, 8);
    assert.deepEqual(
      lessons.map(lesson => lesson.id),
      ['events', 'per90', 'caps', 'weights', 'defenders', 'fragility', 'holdout', 'honesty']
    );
    assert.deepEqual(
      lessons.map(lesson => lesson.checks.length),
      [2, 2, 2, 2, 1, 1, 4, 2]
    );
    assert.ok(lessons.every(lesson => lesson.passed === false));
  }
});

test('buildLesson returns the single choose-a-player lesson for empty rows', () => {
  const expected = [
    {
      title: 'בחרו שחקן',
      body: 'לחצו על שורה בטבלה כדי לראות איך הציון שלו מורכב ממספרים גולמיים.'
    }
  ];
  assert.deepEqual(buildLesson(null), expected);
  assert.deepEqual(buildLesson(undefined, DEFAULT_METRIC), expected);
});
