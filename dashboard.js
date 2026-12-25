const sessions = __CASES__;
const $ = id => document.getElementById(id);
const decisions = new Map();
const order = ['AS-02', 'AS-03', 'AS-04'];
const rank = c => order.includes(c.id) ? order.indexOf(c.id) : order.length;
const queue = [...sessions].sort((a, b) => rank(a) - rank(b) || a.id.localeCompare(b.id));
let current = queue[0];

function add(parent, tag, text, className = '') {
  const el = document.createElement(tag);
  el.className = className;
  el.textContent = text;
  parent.append(el);
  return el;
}

function showRules(active) {
  $('work').hidden = active;
  $('rules').hidden = !active;
  $('cases').setAttribute('aria-pressed', String(!active));
  $('tune').setAttribute('aria-pressed', String(active));
  if (active) renderRules();
  window.scrollTo(0, 0);
}

function describe(kind, detail, previous) {
  switch (kind) {
    case 'role': return previous ? 'Role changed from ' + previous + ' to ' + detail : 'Role set to ' + detail;
    case 'login': return 'Signed in on ' + (detail === 'managed' ? 'a managed' : 'an unmanaged') + ' device';
    case 'read': return detail === '200' ? 'Report opened' : 'Report access blocked';
    case 'export': return detail === '200' ? 'App accepted the export request' : 'App blocked the export request';
    default: return detail;
  }
}

function renderEvidence(c) {
  const previous = c.timeline.find(event => event[2] === 'previous')?.[3];
  $('caseid').textContent = c.id + '  /  ' + c.channel + ' sign-in';
  $('headline').textContent = (c.role === 'analyst' ? 'An analyst' : 'An auditor') +
    (c.action === 'export' ? ' requested an export' : ' requested a report');
  $('facts').textContent = (c.status === '200' ? 'Request accepted' : 'Request blocked') +
    '  ·  ' + (previous ? 'Role changed the day before' : 'No earlier role recorded');
  for (const role of ['analyst', 'auditor']) $(role).className = role === c.role ? 'current' : '';
  $('events').replaceChildren();
  for (const [stamp, source, kind, detail] of c.timeline) {
    if (kind === 'previous') continue;
    const line = add($('events'), 'li', '');
    const time = add(line, 'div', stamp.slice(11, 19), 'stamp');
    add(time, 'span', 'Jun ' + Number(stamp.slice(8, 10)));
    const entry = add(line, 'div', '', 'event');
    add(entry, 'b', describe(kind, detail, previous));
    add(entry, 'small', source + (source === 'Reports' ? ' · HTTP ' + detail : ''));
  }
  $('follow').textContent = c.follow;
  $('points').textContent = 'How the rules scored this case · ' + c.score + (c.score === 1 ? ' point' : ' points');
  $('signals').replaceChildren();
  for (const [label, points] of Object.entries(c.signals)) {
    const row = add($('signals'), 'div', '', 'signal');
    add(row, 'span', label);
    add(row, 'b', '+' + points);
  }
  if (!c.score) add($('signals'), 'p', 'None of the rules applied.');
}

function renderDecision() {
  const choice = decisions.get(current.id);
  $('result').replaceChildren();
  $('yes').setAttribute('aria-pressed', String(choice === true));
  $('no').setAttribute('aria-pressed', String(choice === false));
  $('yes').className = choice === undefined ? 'primary' : '';
  if (choice !== undefined) {
    add($('result'), 'b', current.expected ? 'Follow-up · Escalate' : 'Follow-up · Close case');
    add($('result'), 'p', current.note);
    add($('result'), 'p', choice === current.expected ?
      'Your decision matches the follow-up.' : 'Your decision differs from the follow-up. Which detail changed the picture?');
    const next = add($('result'), 'button', decisions.size === queue.length ?
      'Test the alert rules →' : 'Next unreviewed case →', 'link');
    next.onclick = advance;
  }
  $('picker').replaceChildren();
  for (const c of queue) {
    const option = add($('picker'), 'option', c.id + ' · ' + c.role + (decisions.has(c.id) ? ' ✓' : ''));
    option.value = c.id;
  }
  $('picker').value = current.id;
  $('count').textContent = decisions.size + ' of ' + queue.length + ' reviewed';
  $('done').max = queue.length;
  $('done').value = decisions.size;
  $('unseen').textContent = decisions.size === queue.length ? 'Test the alert rules →' : 'Next unreviewed case →';
}

function select(c, focus = false) {
  current = c;
  $('help').open = $('math').open = false;
  renderEvidence(c);
  renderDecision();
  if (focus) {
    $('headline').focus({preventScroll: true});
    $('caseid').scrollIntoView({block: 'start'});
  }
}

function step(n) {
  return queue[(queue.indexOf(current) + n + queue.length) % queue.length];
}

function advance() {
  for (let n = 1; n <= queue.length; n++) {
    if (!decisions.has(step(n).id)) return select(step(n), true);
  }
  showRules(true);
  $('limit').focus();
}

function classify(c, limit) {
  if (c.score >= limit) return c.expected ? 'Caught' : 'False alarm';
  return c.expected ? 'Missed' : 'Routine';
}

function tally(limit) {
  const count = label => sessions.filter(c => classify(c, limit) === label).length;
  const caught = count('Caught'), missed = count('Missed'), noise = count('False alarm');
  const total = caught + missed;
  return {alerts: caught + noise, caught, total, missed, noise,
          recall: total ? Math.round(100 * caught / total) + '%' : '—'};
}

function renderRules() {
  const limit = Number($('limit').value);
  const result = tally(limit);
  $('value').textContent = limit + (limit === 1 ? ' point' : ' points');
  $('stats').replaceChildren();
  for (const [label, value] of [['Alerts', result.alerts], ['Missed', result.missed],
                                ['False alarms', result.noise], ['Recall', result.recall]]) {
    add(add($('stats'), 'div', label), 'b', value);
  }
  const coverage = result.caught === result.total && result.total > 0
    ? 'All ' + result.total + ' cases that needed investigation were flagged.'
    : 'The rules caught ' + result.caught + ' of ' + result.total + ' cases that needed investigation.';
  $('trade').textContent = result.alerts + ' of ' + sessions.length + ' cases triggered an alert. ' + coverage;
  const three = tally(3), four = tally(4);
  $('experiment').textContent = 'Moving from 4 to 3 adds ' + (three.alerts - four.alerts) +
    ' reviews. You catch ' + (three.caught - four.caught) + ' more cases and get ' +
    (three.noise - four.noise) + (three.noise - four.noise === 1 ? ' additional false alarm.' : ' additional false alarms.');
  $('compare').textContent = limit === 3 ? 'Return to 4 points' : 'Set cutoff to 3 points';
  $('list').replaceChildren();
  for (const c of sessions) {
    const outcome = classify(c, limit);
    const include = {'All cases': true, 'Alerts': c.score >= limit, 'Missed': outcome === 'Missed',
                     'False alarms': outcome === 'False alarm', 'Below cutoff': c.score < limit};
    if (!include[$('filter').value]) continue;
    const warning = outcome === 'Missed' || outcome === 'False alarm';
    const row = add($('list'), 'button', '', warning ? 'record warn' : 'record');
    add(row, 'span', c.id, 'code');
    add(add(row, 'span', '', 'track'), 'span', '', 'fill').style.width = c.score * 10 + '%';
    add(row, 'span', c.score + (c.score === 1 ? ' pt' : ' pts'));
    add(row, 'span', outcome, 'status');
    row.onclick = () => { showRules(false); select(c, true); };
  }
  if (!$('list').children.length) add($('list'), 'p', 'No cases match. Try another filter or cutoff.');
}

$('cases').onclick = () => showRules(false);
$('tune').onclick = $('explain').onclick = () => showRules(true);
$('prev').onclick = () => select(step(-1));
$('next').onclick = () => select(step(1));
$('picker').onchange = () => select(queue.find(c => c.id === $('picker').value));
$('yes').onclick = () => { decisions.set(current.id, true); renderDecision(); };
$('no').onclick = () => { decisions.set(current.id, false); renderDecision(); };
$('unseen').onclick = advance;
$('limit').oninput = $('filter').onchange = renderRules;
$('compare').onclick = () => {
  $('limit').value = Number($('limit').value) === 3 ? '4' : '3';
  renderRules();
};
select(current);
