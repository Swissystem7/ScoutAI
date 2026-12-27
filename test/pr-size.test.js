'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

const prSize = require('../tools/pr-size.js');

test('parseNumstat reads added, deleted and total changed lines per file', () => {
  const files = prSize.parseNumstat('12\t3\tdemo.js\n0\t40\ttest/old.test.js\n');
  assert.deepEqual(files, [
    { path: 'demo.js', added: 12, deleted: 3, changed: 15, binary: false },
    { path: 'test/old.test.js', added: 0, deleted: 40, changed: 40, binary: false }
  ]);
});

test('parseNumstat ignores blank lines, trailing CR and anything that is not a numstat row', () => {
  const files = prSize.parseNumstat('\r\n5\t5\tindex.html\r\nnot a numstat line\n\n');
  assert.deepEqual(files.map((f) => f.path), ['index.html']);
  assert.equal(prSize.totalChanged(files), 10);
});

test('parseNumstat counts a binary file as zero lines and flags it', () => {
  const [file] = prSize.parseNumstat('-\t-\tdata/logo.png\n');
  assert.deepEqual(file, { path: 'data/logo.png', added: 0, deleted: 0, changed: 0, binary: true });
});

test('parseNumstat names a rename after the change, in both git spellings', () => {
  const files = prSize.parseNumstat('1\t1\told.js => new.js\n2\t2\ttest/{a => b}/x.test.js\n');
  assert.deepEqual(files.map((f) => f.path), ['new.js', 'test/b/x.test.js']);
});

test('planSplit leaves a diff inside the budget alone', () => {
  const plan = prSize.planSplit(prSize.parseNumstat('100\t50\tdemo.js\n'), 400);
  assert.equal(plan.total, 150);
  assert.equal(plan.withinBudget, true);
  assert.equal(plan.splittable, true);
  assert.equal(plan.groups.length, 1);
});

test('planSplit packs an over-budget diff into groups that each fit the budget', () => {
  // 1028 changed lines, the size that made PR #104 unmergeable under the 400-line budget.
  const plan = prSize.planSplit(prSize.parseNumstat([
    '300\t20\tdemo.js',
    '180\t10\tindex.html',
    '150\t8\ttrap.js',
    '200\t0\ttest/a.test.js',
    '150\t10\ttest/b.test.js',
    ''
  ].join('\n')), 400);

  assert.equal(plan.total, 1028);
  assert.equal(plan.withinBudget, false);
  assert.equal(plan.splittable, true);
  assert.equal(plan.groups.length, 3);
  for (const group of plan.groups) assert.ok(group.changed <= 400, group.changed + ' > 400');
  assert.equal(plan.groups.reduce((sum, g) => sum + g.changed, 0), 1028);

  // Every file lands in exactly one group.
  const placed = plan.groups.flatMap((g) => g.files.map((f) => f.path)).sort();
  assert.deepEqual(placed, ['demo.js', 'index.html', 'test/a.test.js', 'test/b.test.js', 'trap.js']);
});

test('planSplit is deterministic: the same diff always yields the same plan', () => {
  const numstat = '90\t0\tc.js\n90\t0\ta.js\n90\t0\tb.js\n90\t0\td.js\n';
  const first = prSize.planSplit(prSize.parseNumstat(numstat), 200);
  const second = prSize.planSplit(prSize.parseNumstat(numstat), 200);
  assert.deepEqual(second, first);
  assert.deepEqual(first.groups.map((g) => g.files.map((f) => f.path)), [['a.js', 'b.js'], ['c.js', 'd.js']]);
});

test('planSplit reports a single file larger than the budget instead of hiding it in a group', () => {
  const plan = prSize.planSplit(prSize.parseNumstat('600\t50\tdemo.js\n30\t0\ttest/a.test.js\n'), 400);
  assert.equal(plan.splittable, false);
  assert.deepEqual(plan.oversize.map((f) => f.path), ['demo.js']);
  assert.deepEqual(plan.groups.map((g) => g.files.map((f) => f.path)), [['test/a.test.js']]);
  for (const group of plan.groups) assert.ok(group.changed <= 400);
});

test('validateBudget returns a positive integer budget or defaults to 400', () => {
  assert.equal(prSize.validateBudget(500), 500);
  assert.equal(prSize.validateBudget(-100), 400);
  assert.equal(prSize.validateBudget('invalid'), 400);
});

test('planSplit falls back to the 400-line budget when given a nonsense one', () => {
  for (const bad of [undefined, null, 0, -5, NaN, 'abc']) {
    assert.equal(prSize.planSplit([], bad).budget, 400, 'budget ' + String(bad));
  }
  assert.equal(prSize.planSplit([], '250').budget, 250);
});

test('formatPlan says it is fine when the diff fits, and names each proposed PR when it does not', () => {
  const ok = prSize.formatPlan(prSize.planSplit(prSize.parseNumstat('10\t0\tdemo.js\n'), 400));
  assert.match(ok, /10/);
  assert.doesNotMatch(ok, /PR 1/);

  const over = prSize.formatPlan(prSize.planSplit(prSize.parseNumstat('300\t0\ta.js\n300\t0\tb.js\n'), 400));
  assert.match(over, /PR 1/);
  assert.match(over, /PR 2/);
  assert.match(over, /a\.js/);
  assert.match(over, /b\.js/);
});

test('formatPlan keeps the Hebrew count readable for one group, and for none at all', () => {
  const one = prSize.formatPlan(prSize.planSplit(prSize.parseNumstat('500\t0\ta.js\n90\t0\tb.js\n'), 400));
  assert.match(one, /PR אחד/);
  assert.doesNotMatch(one, /1 PR-ים/);
  assert.match(one, /דורש פיצול ידני/);

  // Nothing is packable: every file on its own already busts the budget.
  const none = prSize.formatPlan(prSize.planSplit(prSize.parseNumstat('500\t0\ta.js\n450\t0\tb.js\n'), 400));
  assert.match(none, /אין פיצול אוטומטי אפשרי/);
  assert.doesNotMatch(none, /0 PR-ים/);
  assert.match(none, /a\.js/);
  assert.match(none, /b\.js/);
});

test('parseArgs defaults to master and 400, and reads both flag spellings', () => {
  assert.deepEqual(prSize.parseArgs([]), { base: 'master', budget: 400, stdin: false, committed: false });
  assert.deepEqual(prSize.parseArgs(['--stdin', '--budget', '200']), {
    base: 'master',
    budget: 200,
    stdin: true,
    committed: false
  });
  assert.deepEqual(prSize.parseArgs(['--base=origin/master', '--budget=120', '--committed']), {
    base: 'origin/master',
    budget: 120,
    stdin: false,
    committed: true
  });
});

test('countLines counts a file git would call N lines, with or without a trailing newline', () => {
  assert.equal(prSize.countLines(''), 0);
  assert.equal(prSize.countLines('a\n'), 1);
  assert.equal(prSize.countLines('a'), 1);
  assert.equal(prSize.countLines('a\nb\nc\n'), 3);
  assert.equal(prSize.countLines('a\nb\nc'), 3);
});

test('numstatForNewFiles turns an untracked file into a numstat row parseNumstat can read back', () => {
  const text = prSize.numstatForNewFiles([
    { path: 'test/new.test.js', lines: 42, binary: false },
    { path: 'data/logo.png', lines: 0, binary: true }
  ]);
  assert.deepEqual(prSize.parseNumstat(text), [
    { path: 'test/new.test.js', added: 42, deleted: 0, changed: 42, binary: false },
    { path: 'data/logo.png', added: 0, deleted: 0, changed: 0, binary: true }
  ]);
});

test('renameTarget resolves a plain rename to the new name', () => {
  assert.equal(prSize.renameTarget('old.js => new.js'), 'new.js');
  assert.equal(prSize.renameTarget('src/old.js => src/new.js'), 'src/new.js');
  assert.equal(prSize.renameTarget('test/old.test.js => test/new.test.js'), 'test/new.test.js');
});

test('renameTarget resolves the brace form to the new name inside the shared parts', () => {
  assert.equal(prSize.renameTarget('dir/{old => new}.js'), 'dir/new.js');
  assert.equal(prSize.renameTarget('test/{a => b}/x.test.js'), 'test/b/x.test.js');
  assert.equal(prSize.renameTarget('src/{old.js => new.js}'), 'src/new.js');
});

test('renameTarget leaves a name without a rename unchanged', () => {
  assert.equal(prSize.renameTarget('demo.js'), 'demo.js');
  assert.equal(prSize.renameTarget('test/a.test.js'), 'test/a.test.js');
  assert.equal(prSize.renameTarget('a=>b'), 'a=>b');
});

test('parseNumstat flags a file as binary when either count is a dash and counts it as zero', () => {
  const files = prSize.parseNumstat('-\t-\tdata/logo.png\n-\t7\tdata/one.bin\n7\t-\tdata/two.bin\n');
  assert.deepEqual(files, [
    { path: 'data/logo.png', added: 0, deleted: 0, changed: 0, binary: true },
    { path: 'data/one.bin', added: 0, deleted: 0, changed: 0, binary: true },
    { path: 'data/two.bin', added: 0, deleted: 0, changed: 0, binary: true }
  ]);
});

test('parseNumstat reads rows with Windows line endings and mixed endings', () => {
  const files = prSize.parseNumstat('3\t2\ta.js\r\n4\t1\tb.js\n5\t0\tc.js\r\n');
  assert.deepEqual(
    files.map((f) => [f.path, f.added, f.deleted, f.changed]),
    [
      ['a.js', 3, 2, 5],
      ['b.js', 4, 1, 5],
      ['c.js', 5, 0, 5]
    ]
  );
});

test('parseNumstat returns no files for empty, null or missing input', () => {
  assert.deepEqual(prSize.parseNumstat(''), []);
  assert.deepEqual(prSize.parseNumstat('\n\n'), []);
  assert.deepEqual(prSize.parseNumstat(null), []);
  assert.deepEqual(prSize.parseNumstat(undefined), []);
  assert.deepEqual(prSize.parseNumstat(), []);
});

test('parseNumstat skips malformed rows instead of guessing', () => {
  const text = [
    'not a numstat line',
    '1\t2',
    '1\t2\t',
    'x\ty\tc.js',
    '1 2 d.js',
    '-1\t2\te.js',
    '1\t-2\tf.js',
    '',
    '   '
  ].join('\n');
  assert.deepEqual(prSize.parseNumstat(text), []);
});

test('parseNumstat trims the ends of a path and keeps spaces inside it', () => {
  const files = prSize.parseNumstat('1\t1\t  dir/my file.js  \n0\t0\tnew.js\n');
  assert.deepEqual(files, [
    { path: 'dir/my file.js', added: 1, deleted: 1, changed: 2, binary: false },
    { path: 'new.js', added: 0, deleted: 0, changed: 0, binary: false }
  ]);
});

test('parseNumstat names the brace rename form after the change', () => {
  const [file] = prSize.parseNumstat('4\t1\tdir/{old => new}.js\n');
  assert.deepEqual(file, { path: 'dir/new.js', added: 4, deleted: 1, changed: 5, binary: false });
});

test('the default budget is 400 and the default base is master', () => {
  assert.equal(prSize.DEFAULT_BUDGET, 400);
  assert.equal(prSize.DEFAULT_BASE, 'master');
  assert.equal(prSize.validateBudget(undefined), 400);
});

test('validateBudget floors a valid budget and rejects zero, negative and non-numeric values', () => {
  assert.equal(prSize.validateBudget(250.9), 250);
  assert.equal(prSize.validateBudget('250'), 250);
  assert.equal(prSize.validateBudget(1), 1);
  for (const bad of [null, 0, -5, NaN, Infinity, 'abc', '']) {
    assert.equal(prSize.validateBudget(bad), 400, 'budget ' + String(bad));
  }
});

test('parseArgs reads a custom budget in both spellings and falls back to 400 for a bad one', () => {
  assert.equal(prSize.parseArgs(['--budget', '250']).budget, 250);
  assert.equal(prSize.parseArgs(['--budget=250']).budget, 250);
  assert.equal(prSize.parseArgs(['--budget', '250.9']).budget, 250);
  for (const argv of [['--budget', 'abc'], ['--budget=abc'], ['--budget', '0'], ['--budget', '-10'], ['--budget']]) {
    assert.equal(prSize.parseArgs(argv).budget, 400, argv.join(' '));
  }
});

test('parseArgs falls back to master for a missing base value and ignores unknown flags', () => {
  assert.deepEqual(prSize.parseArgs(['--base']), { base: 'master', budget: 400, stdin: false, committed: false });
  assert.deepEqual(prSize.parseArgs(['--base=']), { base: 'master', budget: 400, stdin: false, committed: false });
  assert.deepEqual(prSize.parseArgs(['--unknown', 'x', '--committed']), {
    base: 'master',
    budget: 400,
    stdin: false,
    committed: true
  });
});

test('planSplit treats a total exactly at the budget as within it and one line over as over', () => {
  const at = prSize.planSplit(prSize.parseNumstat('300\t100\ta.js\n'), 400);
  assert.equal(at.total, 400);
  assert.equal(at.withinBudget, true);

  const over = prSize.planSplit(prSize.parseNumstat('300\t101\ta.js\n'), 400);
  assert.equal(over.total, 401);
  assert.equal(over.withinBudget, false);
  assert.equal(over.splittable, false);
  assert.deepEqual(over.oversize.map((f) => f.path), ['a.js']);
  assert.deepEqual(over.groups, []);
});

test('planSplit packs the largest files first and fills an open group before starting a new one', () => {
  const plan = prSize.planSplit(prSize.parseNumstat('250\t50\ta.js\n200\t0\tb.js\n120\t80\tc.js\n'), 400);
  assert.equal(plan.total, 700);
  assert.equal(plan.withinBudget, false);
  assert.equal(plan.groups.length, 2);
  assert.deepEqual(
    plan.groups.map((g) => g.changed),
    [300, 400]
  );
  assert.deepEqual(
    plan.groups.map((g) => g.files.map((f) => f.path)),
    [['a.js'], ['b.js', 'c.js']]
  );
});

test('planSplit uses a custom budget for the split plan when the total is over it', () => {
  const plan = prSize.planSplit(prSize.parseNumstat('60\t0\ta.js\n60\t0\tb.js\n60\t0\tc.js\n'), 100);
  assert.equal(plan.budget, 100);
  assert.equal(plan.total, 180);
  assert.equal(plan.withinBudget, false);
  assert.equal(plan.groups.length, 3);
  for (const group of plan.groups) assert.ok(group.changed <= 100, group.changed + ' > 100');
});

test('planSplit handles no files, files without a path and zero-change files', () => {
  assert.deepEqual(prSize.planSplit([], 400), {
    budget: 400,
    total: 0,
    withinBudget: true,
    groups: [],
    oversize: [],
    splittable: true
  });
  assert.equal(prSize.planSplit(null, 400).total, 0);
  assert.equal(prSize.planSplit(undefined, 400).total, 0);

  const plan = prSize.planSplit(
    [{ changed: 99 }, { path: 'a.js', added: 6, deleted: 4, changed: 10, binary: false }],
    400
  );
  assert.equal(plan.total, 10);
  assert.deepEqual(
    plan.groups.map((g) => g.files.map((f) => f.path)),
    [['a.js']]
  );

  const withBinary = prSize.planSplit(prSize.parseNumstat('-\t-\tdata/logo.png\n10\t0\ta.js\n'), 400);
  assert.equal(withBinary.total, 10);
  assert.deepEqual(
    withBinary.groups.map((g) => g.files.map((f) => f.path)),
    [['a.js', 'data/logo.png']]
  );
});

test('formatPlan lists binary files only when an over-budget plan contains one', () => {
  const over = prSize.formatPlan(
    prSize.planSplit(prSize.parseNumstat('300\t0\ta.js\n300\t0\tb.js\n-\t-\tdata/logo.png\n'), 400)
  );
  assert.match(over, /קבצים בינאריים/);
  assert.match(over, /data\/logo\.png/);

  const plain = prSize.formatPlan(prSize.planSplit(prSize.parseNumstat('300\t0\ta.js\n300\t0\tb.js\n'), 400));
  assert.doesNotMatch(plain, /קבצים בינאריים/);

  const within = prSize.formatPlan(prSize.planSplit(prSize.parseNumstat('-\t-\tdata/logo.png\n10\t0\ta.js\n'), 400));
  assert.doesNotMatch(within, /קבצים בינאריים/);
});

test('totalChanged sums changed lines and skips entries without a number', () => {
  assert.equal(prSize.totalChanged([]), 0);
  assert.equal(prSize.totalChanged(null), 0);
  assert.equal(prSize.totalChanged(undefined), 0);
  assert.equal(prSize.totalChanged([null, undefined, {}, { changed: 4 }, { changed: 6 }]), 10);
});

test('countLines returns zero for missing text and counts a final unterminated line', () => {
  assert.equal(prSize.countLines(null), 0);
  assert.equal(prSize.countLines(undefined), 0);
  assert.equal(prSize.countLines('\n'), 1);
  assert.equal(prSize.countLines('a\n\n'), 2);
  assert.equal(prSize.countLines('a\nb'), 2);
});

test('numstatForNewFiles clamps odd line counts and writes a binary row for a binary file', () => {
  assert.equal(prSize.numstatForNewFiles([]), '');
  assert.equal(prSize.numstatForNewFiles(null), '');
  const text = prSize.numstatForNewFiles([
    { path: 'a.js', lines: -3, binary: false },
    { path: 'b.js', lines: 3.9, binary: false },
    { path: 'c.js', lines: NaN, binary: false },
    { path: 'data/x.png', lines: 99, binary: true }
  ]);
  assert.equal(text, '0\t0\ta.js\n3\t0\tb.js\n0\t0\tc.js\n-\t-\tdata/x.png');
  assert.deepEqual(
    prSize.parseNumstat(text).map((f) => [f.path, f.changed, f.binary]),
    [
      ['a.js', 0, false],
      ['b.js', 3, false],
      ['c.js', 0, false],
      ['data/x.png', 0, true]
    ]
  );
});
