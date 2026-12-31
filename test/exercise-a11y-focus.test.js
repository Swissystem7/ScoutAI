'use strict';

// Issue #212: the guided-exercise buttons (#applyHint, #resetExercise) name
// the regions they update, carry an accessible name that matches their
// title, and never strand keyboard focus on a button that just disabled
// itself - focus moves to the sibling button, or to the summary.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'lab.html'), 'utf8');

function tagOf(id) {
  const m = html.match(new RegExp('<(?:button|p|ul) id="' + id + '"[^>]*>'));
  return m ? m[0] : '';
}
function attr(tag, name) {
  const m = tag.match(new RegExp(name + '="([^"]*)"'));
  return m ? m[1] : null;
}
// Pull a function declaration out of the page script (brace-matched) so the
// cases below run the shipped code, not a copy of it.
function extractFn(name) {
  const start = html.indexOf('function ' + name + '(');
  assert.ok(start >= 0, name + ' exists in lab.html');
  let depth = 0;
  const from = html.indexOf('{', start);
  for (let i = from; i < html.length; i++) {
    if (html[i] === '{') depth++;
    else if (html[i] === '}') {
      depth--;
      if (!depth) return html.slice(start, i + 1);
    }
  }
  throw new Error('unbalanced braces in ' + name);
}
function stubEl() {
  return {
    disabled: false,
    attrs: {},
    focused: false,
    textContent: '',
    innerHTML: '',
    setAttribute(k, v) { this.attrs[k] = v; },
    focus() { this.focused = true; },
  };
}
function loadExerciseFns(documentStub) {
  const src = extractFn('setExerciseButton') + '\n' + extractFn('renderExercise');
  return new Function('document', src + '\nreturn { setExerciseButton, renderExercise };')(documentStub);
}

test('both exercise buttons declare aria-controls over the summary and the checks', () => {
  for (const id of ['applyHint', 'resetExercise']) {
    assert.equal(attr(tagOf(id), 'aria-controls'), 'exerciseSummary exerciseChecks', id);
  }
});

test('both exercise buttons carry an aria-label identical to their title', () => {
  for (const id of ['applyHint', 'resetExercise']) {
    const tag = tagOf(id);
    assert.ok(attr(tag, 'title'), id + ' has a title');
    assert.equal(attr(tag, 'aria-label'), attr(tag, 'title'), id);
  }
});

test('the checks list has an accessible name and the summary can receive focus', () => {
  assert.equal(attr(tagOf('exerciseChecks'), 'aria-label'), 'בדיקות התרגיל');
  assert.equal(attr(tagOf('exerciseSummary'), 'tabindex'), '-1');
});

test('setExerciseButton moves focus off a button it disables', () => {
  const summary = stubEl();
  const btn = stubEl();
  const other = stubEl();
  const doc = { activeElement: btn, getElementById: (id) => (id === 'exerciseSummary' ? summary : null) };
  const { setExerciseButton } = loadExerciseFns(doc);

  // focused + disabled, sibling available: focus goes to the sibling,
  // and title and aria-label move together
  setExerciseButton(btn, true, 'כבר מיושם', other);
  assert.equal(btn.disabled, true);
  assert.equal(btn.attrs.title, 'כבר מיושם');
  assert.equal(btn.attrs['aria-label'], 'כבר מיושם');
  assert.equal(other.focused, true);
  assert.equal(summary.focused, false);

  // focused + disabled, sibling disabled too: focus lands on the summary
  const btn2 = stubEl();
  const other2 = stubEl();
  other2.disabled = true;
  doc.activeElement = btn2;
  summary.focused = false;
  setExerciseButton(btn2, true, 'כבר מיושם', other2);
  assert.equal(other2.focused, false);
  assert.equal(summary.focused, true);

  // not focused: disabling moves nothing
  const btn3 = stubEl();
  const other3 = stubEl();
  doc.activeElement = null;
  summary.focused = false;
  setExerciseButton(btn3, true, 'כבר מיושם', other3);
  assert.equal(other3.focused, false);
  assert.equal(summary.focused, false);

  // focused but staying enabled: focus stays put
  const btn4 = stubEl();
  const other4 = stubEl();
  doc.activeElement = btn4;
  setExerciseButton(btn4, false, 'הציעו נקודת התחלה', other4);
  assert.equal(btn4.disabled, false);
  assert.equal(other4.focused, false);
  assert.equal(summary.focused, false);
});

test('the no-data branch retitles both buttons instead of leaving a stale title', () => {
  const els = {
    exercisePrompt: stubEl(),
    exerciseSummary: stubEl(),
    exerciseChecks: stubEl(),
    applyHint: stubEl(),
    resetExercise: stubEl(),
  };
  els.resetExercise.attrs.title = 'משקלות המדד כבר בברירת המחדל (40/30/30, ללא נרמול עמדה)';
  const doc = { activeElement: null, getElementById: (id) => els[id] || null };
  const { renderExercise } = loadExerciseFns(doc);
  renderExercise({ exercise: null, spec: null });
  for (const id of ['applyHint', 'resetExercise']) {
    assert.equal(els[id].disabled, true, id);
    assert.equal(els[id].attrs.title, 'אין נתוני תרגיל זמינים עבור השכבה הנוכחית', id);
    assert.equal(els[id].attrs['aria-label'], 'אין נתוני תרגיל זמינים עבור השכבה הנוכחית', id);
  }
  assert.equal(els.exerciseSummary.textContent, 'אין נתוני תרגיל זמינים עבור השכבה הנוכחית.');
});
