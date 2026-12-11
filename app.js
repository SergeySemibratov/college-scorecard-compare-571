'use strict';

const scorecardFields = ['UNITID', 'INSTNM', 'STABBR', 'CONTROL', 'NPT4_PUB', 'NPT4_PRIV', 'C150_4', 'MD_EARN_WNE_P10', 'GRAD_DEBT_MDN'];
const metrics = [
  { key: 'price', title: 'Average annual net price', definition: 'After grants and scholarships. Public-college figures use in-state tuition.' },
  { key: 'completion', title: 'Completion rate', definition: 'Full-time, first-time bachelor’s students who finish within 150% of the usual time.', percent: true },
  { key: 'earnings', title: 'Median earnings', definition: 'Among former students working and not enrolled 10 years after entry.' },
  { key: 'debt', title: 'Median federal student debt', definition: 'Cumulative student loan debt among borrowers who completed.' },
];
const sample = [
  { id: 'sample-a', name: 'Fictional Northfield College', state: 'MA', price: 14200, completion: .66, earnings: 53600, debt: 19200 },
  { id: 'sample-b', name: 'Fictional Harbor University', state: 'RI', price: 22900, completion: .79, earnings: 61800, debt: 23900 },
  { id: 'sample-c', name: 'Fictional Cedar College', state: 'VT', price: 17800, completion: .71, earnings: null, debt: 21300 },
];
const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 });
const points = new Intl.NumberFormat('en-US', { maximumFractionDigits: 1 });

function forEachCsvRow(text, consume) {
  let row = [];
  let value = '';
  let quoted = false;
  let closedQuote = false;
  const endCell = () => {
    row.push(value);
    value = '';
    closedQuote = false;
  };
  const endRow = () => {
    endCell();
    if (row.some((cell) => cell !== '')) consume(row);
    row = [];
  };

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') value += char;
      else if (text[i + 1] === '"') {
        value += '"';
        i += 1;
      } else {
        quoted = false;
        closedQuote = true;
      }
      continue;
    }
    if (char === ',') endCell();
    else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[i + 1] === '\n') i += 1;
      endRow();
    } else if (char === '"' && value === '' && !closedQuote) quoted = true;
    else if (char === '"' || closedQuote) throw new Error('Invalid CSV quoting. Open the original institution-level export.');
    else value += char;
  }
  if (quoted) throw new Error('The CSV ends inside a quoted field.');
  if (row.length || value !== '' || closedQuote) endRow();
}

function readNumber(raw, max = Infinity) {
  if (!raw) return null;
  const value = Number(raw);
  return Number.isFinite(value) && value >= 0 && value <= max ? value : null;
}

function loadScorecard(text) {
  const colleges = new Map();
  let columns;
  let width;
  forEachCsvRow(text.replace(/^\uFEFF/, ''), (row) => {
    if (!columns) {
      const headers = row.map((cell) => cell.trim().toUpperCase());
      const missing = scorecardFields.filter((field) => !headers.includes(field));
      if (missing.length) throw new Error(`Missing columns: ${missing.join(', ')}. Open an institution-level Scorecard CSV.`);
      if (scorecardFields.some((field) => headers.indexOf(field) !== headers.lastIndexOf(field))) {
        throw new Error('The CSV has duplicate Scorecard headers.');
      }
      width = row.length;
      columns = Object.fromEntries(scorecardFields.map((field) => [field, headers.indexOf(field)]));
      return;
    }

    if (row.length !== width) throw new Error('A CSV row has a different number of fields from the header.');
    const field = (name) => row[columns[name]].trim();
    const id = field('UNITID');
    const name = field('INSTNM');
    if (!id || !name) return;
    if (colleges.has(id)) throw new Error('The CSV contains repeated institution IDs. Choose a single institution-level export.');
    const control = field('CONTROL');
    let price = null;
    if (control === '1') price = readNumber(field('NPT4_PUB'));
    if (control === '2' || control === '3') price = readNumber(field('NPT4_PRIV'));
    colleges.set(id, {
      id, name, state: field('STABBR'), price,
      completion: readNumber(field('C150_4'), 1),
      earnings: readNumber(field('MD_EARN_WNE_P10')),
      debt: readNumber(field('GRAD_DEBT_MDN')),
    });
  });
  if (colleges.size < 2) throw new Error('The CSV needs at least two institutions with a name and institution ID.');
  return [...colleges.values()].sort((a, b) => a.name.localeCompare(b.name, 'en-US') || a.id.localeCompare(b.id));
}

function formatChange(a, b, isPercent) {
  if (a == null || b == null) return '—';
  const change = isPercent ? Math.round((b - a) * 1000) / 10 : Math.round(b - a);
  const sign = change > 0 ? '+' : change < 0 ? '−' : '';
  const amount = isPercent ? `${points.format(Math.abs(change))} pp` : dollars.format(Math.abs(change));
  return `${sign}${amount}`;
}

function formatValue(value, isPercent) {
  if (value == null) return 'Unavailable';
  return isPercent ? percent.format(value) : dollars.format(value);
}

function importNotice(fileName, colleges) {
  const count = colleges.length.toLocaleString('en-US');
  const sampleLabel = colleges.every((college) => college.id.startsWith('sample-')) ? ' Fictional sample data.' : '';
  return `${fileName} loaded. ${count} institutions.${sampleLabel}`;
}

function startBrowser() {
  const get = (id) => document.getElementById(id);
  const sides = ['a', 'b'].map((side) => ({
    filter: get(`filter-${side}`), select: get(`college-${side}`), count: get(`count-${side}`), heading: get(`name-${side}`), id: '',
  }));
  let colleges;
  let importVersion = 0;

  function showChoices(side) {
    const query = side.filter.value.trim().toLocaleLowerCase('en-US');
    const matches = [...colleges.values()].filter((school) => `${school.name} ${school.state} ${school.id}`.toLocaleLowerCase('en-US').includes(query));
    const label = (school) => `${school.name}${school.state ? ` (${school.state})` : ''}`;
    const choices = document.createDocumentFragment();
    const selected = colleges.get(side.id);
    if (selected && !matches.some((school) => school.id === side.id)) {
      choices.append(new Option(`${label(selected)} — current choice`, selected.id));
    }
    for (const school of matches) choices.append(new Option(label(school), school.id));
    side.select.replaceChildren(choices);
    side.select.value = side.id;
    side.count.textContent = matches.length === 1 ? '1 matching college' : `${matches.length.toLocaleString('en-US')} matching colleges`;
  }

  function drawComparison() {
    const [a, b] = sides.map((side) => colleges.get(side.id));
    sides[0].heading.textContent = a.name;
    sides[1].heading.textContent = b.name;
    get('selection-status').textContent = a.id === b.id ? 'You selected the same institution twice. Choose a different college to compare.' : '';
    const rows = metrics.map(({ key, title, definition, percent: isPercent }) => {
      const row = document.createElement('tr');
      const heading = document.createElement('th');
      heading.scope = 'row';
      heading.textContent = title;
      const detail = document.createElement('small');
      detail.className = 'definition';
      detail.textContent = definition;
      heading.append(detail);
      row.append(heading);
      for (const value of [formatValue(a[key], isPercent), formatValue(b[key], isPercent), formatChange(a[key], b[key], isPercent)]) {
        row.insertCell().textContent = value;
      }
      return row;
    });
    get('metrics').replaceChildren(...rows);
  }

  function replaceData(records, notice) {
    colleges = new Map(records.map((school) => [school.id, school]));
    sides.forEach((side, index) => {
      side.filter.value = '';
      side.id = records[index].id;
      showChoices(side);
    });
    get('data-status').textContent = notice;
    drawComparison();
  }

  for (const side of sides) {
    side.filter.addEventListener('input', () => showChoices(side));
    side.select.addEventListener('change', () => {
      side.id = side.select.value;
      drawComparison();
    });
  }

  get('swap-colleges').addEventListener('click', () => {
    const [left, right] = sides;
    [left.id, right.id] = [right.id, left.id];
    [left.filter.value, right.filter.value] = [right.filter.value, left.filter.value];
    sides.forEach(showChoices);
    drawComparison();
  });

  const fileInput = get('csv-file');
  fileInput.addEventListener('change', async () => {
    const file = fileInput.files[0];
    fileInput.value = '';
    if (!file) return;
    const version = ++importVersion;
    const status = get('data-status');
    status.textContent = `Reading ${file.name}…`;
    try {
      const contents = await file.text();
      if (version !== importVersion) return;
      const records = loadScorecard(contents);
      replaceData(records, importNotice(file.name, records));
    } catch (error) {
      if (version === importVersion) status.textContent = `${error.message} Showing the previous dataset.`;
    }
  });
  function resetSample() {
    importVersion += 1;
    replaceData(sample, 'Sample mode. The school names and values are fictional.');
  }
  get('reset-sample').addEventListener('click', resetSample);
  resetSample();
}

if (typeof module !== 'undefined') module.exports = { loadScorecard, formatChange, formatValue, importNotice, sample };
if (typeof document !== 'undefined') startBrowser();
