// Prioritize screen - two-pane.
//   LEFT  · Priority matrix (primary): Now / Next / Later columns. Drag from
//          inbox or between buckets. Re-rank within a bucket.
//   RIGHT · Inbox sidebar: unprioritized tasks, with the same filter UI as
//          the Tasks page.
//
// Default state: all tasks pre-organized based on context the assistant
// gathered earlier (see PRIORITY_SEED). One LLM-grouped dependency cluster
// is included as the headline example.

// ───────────────────────────── DATA ──────────────────────────────────────

// Each task: id, title, project, color, source, due (ISO date or null),
// duration, weight (1-3 priority within bucket), bucket ('inbox'|'now'|'next'|'later')
// Group: { id, isGroup: true, title, rationale, bucket, weight, due, color, project,
//          subtasks: [task-like rows in suggested order] }

const today = new Date('2026-05-06'); // anchor "today" for the demo
const isoFromOffset = (d) => {
  const x = new Date(today); x.setDate(today.getDate() + d);
  return x.toISOString().slice(0, 10);
};

// All tasks start in `inbox`. The `target` field is where Auto-rank will
// place them - populated by the assistant's offline analysis (due dates,
// dependency detection, project context). Priority weights start at 1; the
// auto-rank pass writes the suggested weight at the same time it moves the
// task into a bucket.

// The dependency group only appears AFTER auto-rank links the subtasks
// into a chain. Pre-rank, the same 5 tasks live in the inbox individually
// (see GROUP_SUBTASKS_AS_INBOX below).
const DECK_GROUP = {
  id: 'g-deck',
  isGroup: true,
  title: 'Ship the Q3 board deck by Friday',
  rationale:
    "5 tasks across Asana, Gmail and Tasks all roll up to Friday's board read. " +
    "Ordered so blockers (data + transcripts) clear before drafting.",
  bucket: 'inbox', target: 'now', targetWeight: 3,
  weight: 1,
  due: isoFromOffset(2),
  color: TOKENS.blue,
  project: 'Work',
  subtasks: [
    { id: 'g-deck-1', title: 'Pull Q3 revenue + retention numbers from Looker', source: 'asana',  duration: '40m', due: isoFromOffset(0) },
    { id: 'g-deck-2', title: 'Follow up on customer interview transcripts',     source: 'gmail',  duration: '15m', due: isoFromOffset(0) },
    { id: 'g-deck-3', title: 'Outline narrative + key metrics',                 source: 'asana',  duration: '45m', due: isoFromOffset(1) },
    { id: 'g-deck-4', title: 'Draft slides 3–7',                                source: 'asana',  duration: '2h',  due: isoFromOffset(1) },
    { id: 'g-deck-5', title: 'Review w/ Maya before sending',                   source: 'gmail',  duration: '20m', due: isoFromOffset(2) },
  ],
};

// Pre-rank: each subtask sits in the inbox as a standalone task. Auto-rank
// detects the dependency chain and replaces them with DECK_GROUP in NOW.
const DECK_SUBTASKS_AS_INBOX = DECK_GROUP.subtasks.map(s => ({
  ...s,
  project: 'Work',
  color: TOKENS.blue,
  weight: 1,
  bucket: 'inbox',
  target: '__group:g-deck',
}));

const PRIORITY_SEED = [
  ...DECK_SUBTASKS_AS_INBOX,

  // ── Will land in NOW (this week) ───────────────────────────────────────
  // Every task here also has a 1:1 match on the calendar in calendar-screen.jsx
  // (PRIORITIZED_NOW). The exception is `p22` Mom - call back, which auto-ranks
  // to NOW but is intentionally NOT placed on the calendar - the user drags it.
  { id: 'p1',  title: 'Renew car registration',                project: 'Personal', color: TOKENS.amber, source: 'gtasks', due: isoFromOffset(0),  duration: '15m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 3 },
  { id: 'p2',  title: 'Confirm dentist appointment',           project: 'Personal', color: TOKENS.amber, source: 'gmail',  due: isoFromOffset(-1), duration: '5m',  weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 3, overdue: true },
  { id: 'p3',  title: 'Review Acme contract redlines',         project: 'Work',     color: TOKENS.blue,  source: 'gmail',  due: isoFromOffset(1),  duration: '45m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 3 },
  { id: 'p4',  title: 'Reply to Maya re: hiring loop feedback',project: 'Work',     color: TOKENS.blue,  source: 'gmail',  due: isoFromOffset(1),  duration: '20m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },
  { id: 'p5',  title: 'Book flights for Lisbon offsite',       project: 'Personal', color: TOKENS.amber, source: 'gmail',  due: isoFromOffset(3),  duration: '20m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },
  { id: 'p6',  title: 'Draft 2026 OKRs',                       project: 'Work',     color: TOKENS.blue,  source: 'asana',  due: isoFromOffset(2),  duration: '1.5h',weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },
  { id: 'p7',  title: 'Q4 hiring plan - first draft',          project: 'Work',     color: TOKENS.blue,  source: 'asana',  due: isoFromOffset(2),  duration: '1h',  weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },
  { id: 'p8',  title: 'Action required: 401k enrollment',      project: 'Personal', color: TOKENS.amber, source: 'gmail',  due: isoFromOffset(3),  duration: '20m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },
  { id: 'p9',  title: 'Plan birthday dinner for Mira',         project: 'Social',   color: TOKENS.rose,  source: 'gtasks', due: isoFromOffset(4),  duration: '20m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },
  { id: 'p10', title: 'Onboarding doc for new hire',           project: 'Work',     color: TOKENS.blue,  source: 'asana',  due: isoFromOffset(4),  duration: '45m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 1 },
  { id: 'p13', title: 'Schedule annual physical',              project: 'Personal', color: TOKENS.amber, source: 'gtasks', due: isoFromOffset(2),  duration: '10m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },
  { id: 'p14', title: 'Look into apartment renewal',           project: 'Personal', color: TOKENS.amber, source: 'gtasks', due: isoFromOffset(3),  duration: null,  weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 1 },
  { id: 'p15', title: 'Vendor renewal: Notion',                project: 'Work',     color: TOKENS.blue,  source: 'asana',  due: isoFromOffset(4),  duration: '15m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },
  { id: 'p16', title: 'Replace screenshots in onboarding deck',project: 'Work',     color: TOKENS.blue,  source: 'asana',  due: isoFromOffset(0),  duration: '30m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 1 },
  { id: 'p17', title: 'Pick up dry cleaning',                  project: 'Personal', color: TOKENS.amber, source: 'gtasks', due: isoFromOffset(2),  duration: '15m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 1 },
  { id: 'p18', title: 'Refill prescription',                   project: 'Personal', color: TOKENS.amber, source: 'gtasks', due: isoFromOffset(0),  duration: '15m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },
  { id: 'p19', title: 'Find a plumber',                        project: 'Personal', color: TOKENS.amber, source: 'gtasks', due: null,              duration: '30m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 1 },
  { id: 'p20', title: 'Rebook Lucien dinner (3rd try)',        project: 'Social',   color: TOKENS.rose,  source: 'gtasks', due: null,              duration: '30m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },
  { id: 'p21', title: 'Buy gift for Mira',                     project: 'Social',   color: TOKENS.rose,  source: 'gtasks', due: isoFromOffset(3),  duration: '30m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },
  { id: 'p22', title: 'Mom - call back',                       project: 'Social',   color: TOKENS.rose,  source: 'gtasks', due: null,              duration: '20m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },
  { id: 'p23', title: 'Donate old laptop',                     project: 'Personal', color: TOKENS.amber, source: 'gtasks', due: null,              duration: '15m', weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 1 },
  { id: 'p24', title: 'Costco run',                            project: 'Personal', color: TOKENS.amber, source: 'gtasks', due: null,              duration: '1h',  weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 1 },
  { id: 'p25', title: 'Ship the PR-review checklist',          project: 'Work',     color: TOKENS.blue,  source: 'asana',  due: isoFromOffset(2),  duration: '1h',  weight: 1, bucket: 'inbox', target: 'now',   targetWeight: 2 },

  // ── Will land in NEXT (next week) - visible in matrix, not on calendar ─
  { id: 'p30', title: 'Performance review prep · Sarah',       project: 'Work',     color: TOKENS.blue,  source: 'asana',  due: isoFromOffset(8),  duration: '45m', weight: 1, bucket: 'inbox', target: 'next',  targetWeight: 2 },
  { id: 'p31', title: 'Renew passport (expires Aug)',          project: 'Personal', color: TOKENS.amber, source: 'gtasks', due: isoFromOffset(10), duration: '1h',  weight: 1, bucket: 'inbox', target: 'next',  targetWeight: 2 },
  { id: 'p32', title: 'Write Q3 retro doc',                    project: 'Work',     color: TOKENS.blue,  source: 'asana',  due: isoFromOffset(11), duration: '1h',  weight: 1, bucket: 'inbox', target: 'next',  targetWeight: 1 },

  // ── Will land in LATER (someday) ───────────────────────────────────────
  { id: 'p11', title: 'Pick a CRM (again)',                    project: 'Work',     color: TOKENS.blue,  source: 'asana',  due: null, duration: null,  weight: 1, bucket: 'inbox', target: 'later', targetWeight: 1 },
  { id: 'p12', title: 'Audit linear → asana migration backlog',project: 'Work',     color: TOKENS.blue,  source: 'asana',  due: null, duration: null,  weight: 1, bucket: 'inbox', target: 'later', targetWeight: 1 },
  { id: 'p33', title: 'Read Power Broker (still)',             project: 'Personal', color: TOKENS.amber, source: 'gtasks', due: null, duration: null,  weight: 1, bucket: 'inbox', target: 'later', targetWeight: 1 },

  // ── Stays in INBOX after auto-rank (low signal / kept on the side) ─────
  // These never make it onto the calendar - they're either too vague,
  // too low priority, or the kind of "I'll get to it" noise that sits in
  // an inbox forever. Useful demo evidence that auto-rank is filtering,
  // not just bucket-sorting everything.
  { id: 'p40', title: 'Re: quick question',                    project: 'Work',     color: TOKENS.blue,  source: 'gmail',  due: null, duration: null,  weight: 1, bucket: 'inbox', target: 'inbox', targetWeight: 1 },
  { id: 'p41', title: 'FW: invoice #4471 - needs approval',    project: 'Work',     color: TOKENS.blue,  source: 'gmail',  due: null, duration: null,  weight: 1, bucket: 'inbox', target: 'inbox', targetWeight: 1 },
  { id: 'p42', title: 'Re: lunch next week?',                  project: 'Social',   color: TOKENS.rose,  source: 'gmail',  due: null, duration: null,  weight: 1, bucket: 'inbox', target: 'inbox', targetWeight: 1 },
  { id: 'p43', title: 'Travel insurance - pls review',         project: 'Personal', color: TOKENS.amber, source: 'gmail',  due: null, duration: null,  weight: 1, bucket: 'inbox', target: 'inbox', targetWeight: 1 },
  { id: 'p44', title: 'asana#2341',                            project: 'Work',     color: TOKENS.blue,  source: 'asana',  due: null, duration: null,  weight: 1, bucket: 'inbox', target: 'inbox', targetWeight: 1 },
  { id: 'p45', title: 'Update team page',                      project: 'Work',     color: TOKENS.blue,  source: 'asana',  due: null, duration: '15m', weight: 1, bucket: 'inbox', target: 'inbox', targetWeight: 1 },
  { id: 'p46', title: 'Re: thoughts on the deck?',             project: 'Work',     color: TOKENS.blue,  source: 'gmail',  due: null, duration: null,  weight: 1, bucket: 'inbox', target: 'inbox', targetWeight: 1 },
  { id: 'p47', title: '?',                                     project: 'Personal', color: TOKENS.amber, source: 'gtasks', due: null, duration: null,  weight: 1, bucket: 'inbox', target: 'inbox', targetWeight: 1 },
];

// Bucket accents are intentionally OFF-PALETTE from the project tags
// (Work=blue, Personal=amber, Social=rose) so the matrix chrome doesn't
// read as a project. Gradients sweep across two adjacent hues so the
// difference between Now / Next / Later stays legible at a glance.
const BUCKET_META = {
  now: {
    label: 'Now', sub: 'this week',
    accent:   'oklch(0.50 0.13 150)',                                              // green - darkest (highest priority)
    gradient: 'linear-gradient(135deg, oklch(0.62 0.13 150) 0%, oklch(0.40 0.13 150) 100%)',
    tint:     'oklch(0.96 0.04 150)',
    tintHover:'oklch(0.92 0.06 150)',
  },
  next: {
    label: 'Next', sub: 'next week',
    accent:   'oklch(0.66 0.10 150)',                                              // green - mid
    gradient: 'linear-gradient(135deg, oklch(0.78 0.09 150) 0%, oklch(0.58 0.11 150) 100%)',
    tint:     'oklch(0.96 0.04 150)',
    tintHover:'oklch(0.93 0.06 150)',
  },
  later: {
    label: 'Later', sub: 'someday',
    accent:   'oklch(0.80 0.06 150)',                                              // green - lightest
    gradient: 'linear-gradient(135deg, oklch(0.90 0.05 150) 0%, oklch(0.74 0.07 150) 100%)',
    tint:     'oklch(0.97 0.03 150)',
    tintHover:'oklch(0.94 0.05 150)',
  },
};

// ─────────────────────── HELPERS ─────────────────────────────────────────

const fmtDue = (iso) => {
  if (!iso) return null;
  const d = new Date(iso);
  const diff = Math.round((d - today) / 86400000);
  if (diff < 0)  return diff === -1 ? 'Yesterday' : `${-diff}d overdue`;
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff <= 6) return d.toLocaleDateString('en-US', { weekday: 'short' });
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

const isOverdue = (iso) => iso && new Date(iso) < today;

// Multi-layer sort: weight desc (4=highest), then date asc (nulls last).
// Priority weight is the primary key so a bucket's rows always read top-down
// from highest priority to lowest. Date is the tiebreaker within a weight.
const prioritySort = (a, b) => {
  const aw = a.weight || 1;
  const bw = b.weight || 1;
  if (aw !== bw) return bw - aw;
  const aDue = a.due ? new Date(a.due).getTime() : Infinity;
  const bDue = b.due ? new Date(b.due).getTime() : Infinity;
  return aDue - bDue;
};

// Duration / due bucket helpers (mirroring tasks page)
const durationBucket = (d) => {
  if (!d) return 'none';
  const m = String(d).match(/([\d.]+)\s*(h|m)/);
  if (!m) return 'none';
  const v = parseFloat(m[1]);
  const mins = m[2] === 'h' ? v * 60 : v;
  if (mins <= 20) return 'quick';
  if (mins <= 60) return 'medium';
  return 'long';
};
const dueBucketIso = (iso) => {
  if (!iso) return 'none';
  const diff = Math.round((new Date(iso) - today) / 86400000);
  if (diff <= 0) return 'today';
  if (diff <= 6) return 'thisWeek';
  if (diff <= 13) return 'nextWeek';
  return 'later';
};

// ─────────────────────── ATOMIC ROWS ─────────────────────────────────────

// Google-color exclamation marks - priority signal. Up to 4 marks, one
// per Google brand color (blue → red → yellow → green for 1→4).
const GOOGLE_PRIORITY_COLORS = [GOOGLE_BLUE, GOOGLE_RED, GOOGLE_YELLOW, GOOGLE_GREEN];

const PriorityMarks = ({ weight = 1, size = 12, glyph = '!' }) => {
  const w = Math.max(1, Math.min(4, weight));
  return (
    <div style={{display: 'inline-flex', gap: 2, alignItems: 'center'}}>
      {Array.from({length: w}).map((_, i) => (
        <span key={i} style={{
          fontFamily: "'Space Grotesk', 'Inter', sans-serif",
          fontWeight: 700, fontSize: size, lineHeight: 1,
          color: GOOGLE_PRIORITY_COLORS[i],
          letterSpacing: '-0.05em',
        }}>{glyph}</span>
      ))}
    </div>
  );
};

const PriorityControl = ({ weight, onChange, compact, glyph = '!' }) => (
  <button
    onClick={(e) => { e.stopPropagation(); onChange(((weight) % 4) + 1); }}
    title={`Priority: ${weight}/4 - click to change`}
    style={{
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      minWidth: compact ? 48 : 54, height: compact ? 30 : 34,
      padding: compact ? '0 11px' : '0 13px',
      border: `1px solid ${TOKENS.line}`, background: '#fff',
      borderRadius: 999, fontFamily: 'inherit', cursor: 'pointer',
    }}
    onMouseEnter={e => e.currentTarget.style.borderColor = TOKENS.lineStrong}
    onMouseLeave={e => e.currentTarget.style.borderColor = TOKENS.line}
  >
    <PriorityMarks weight={weight} size={compact ? 17 : 19} glyph={glyph}/>
  </button>
);

// Source badge - tiny, reused from tasks screen vocab
const TinySource = ({ source }) => {
  const meta = { gmail: 'mail', asana: 'asana', gtasks: 'gtasks' };
  const colors = {
    gmail: 'oklch(0.62 0.14 20)', asana: 'oklch(0.62 0.16 0)', gtasks: 'oklch(0.58 0.14 250)',
  };
  return (
    <Icon name={meta[source]} size={11} stroke={2} style={{color: colors[source], flexShrink: 0}}/>
  );
};

// A single task row in the inbox (lighter density than the matrix row)
const InboxTaskRow = ({ task, selected, onToggle, onDragStart, onDragEnd, onWeight, onClick }) => {
  const noDue = !task.due;
  return (
    <div
      draggable
      onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; onDragStart(task); }}
      onDragEnd={onDragEnd}
      onClick={() => onClick && onClick(task)}
      style={{
        display: 'grid', gridTemplateColumns: '18px 1fr auto auto',
        alignItems: 'center', gap: 8, padding: '10px 12px',
        borderBottom: `1px solid ${TOKENS.line}`,
        background: selected ? `oklch(from ${TOKENS.blue} 0.97 calc(c * 0.2) h)` : 'transparent',
        cursor: 'grab',
        position: 'relative',
      }}
      onMouseEnter={(e) => { if (!selected) e.currentTarget.style.background = TOKENS.bgSunken; }}
      onMouseLeave={(e) => { if (!selected) e.currentTarget.style.background = 'transparent'; }}
    >

      <div onClick={(e) => { e.stopPropagation(); onToggle(task.id); }} style={{
        width: 16, height: 16, borderRadius: 5, flexShrink: 0,
        border: `1.5px solid ${selected ? TOKENS.blue : TOKENS.inkFaint}`,
        background: selected ? TOKENS.blue : 'transparent',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        {selected && <Icon name="check" size={10} stroke={2.6} style={{color: '#fff'}}/>}
      </div>
      <div style={{minWidth: 0}}>
        <div style={{
          fontSize: 12.5, color: TOKENS.ink, fontWeight: 500,
          lineHeight: 1.3, letterSpacing: -0.1,
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
        }}>
          {task.title}
        </div>
        <div style={{display: 'flex', alignItems: 'center', gap: 6, marginTop: 3}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 3, fontSize: 10.5, color: TOKENS.inkMuted}}>
            <div style={{width: 5, height: 5, borderRadius: 3, background: task.color}}/>
            {task.project}
          </div>
          <TinySource source={task.source}/>
          {task.duration && (
            <div style={{display: 'flex', alignItems: 'center', gap: 2, fontSize: 10.5, color: TOKENS.inkMuted}}>
              <Icon name="clock" size={9}/> {task.duration}
            </div>
          )}
        </div>
      </div>
      <div style={{
        fontSize: 10.5,
        color: TOKENS.inkMuted,
        whiteSpace: 'nowrap',
      }}>
        {noDue ? 'no date' : fmtDue(task.due)}
      </div>
      <div
        aria-label="Unprioritized"
        title="Drag into a priority lane to rank"
        style={{
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          height: 24, padding: '0 8px', borderRadius: 6,
          border: `1px dashed ${TOKENS.line}`,
          color: TOKENS.inkFaint, fontSize: 11, lineHeight: 1,
          fontWeight: 500, letterSpacing: 0.2,
          background: 'transparent', cursor: 'inherit',
        }}
      >
        ?
      </div>
    </div>
  );
};

// A group row - collapsed: shows headline + count. Expanded: shows ordered subtasks.
const GroupRow = ({ group, expanded, onToggleExpand, onDragStart, onDragEnd }) => {
  const noDue = !group.due;
  return (
    <div
      style={{
        borderBottom: `1px solid ${TOKENS.line}`,
        background: expanded ? TOKENS.bgSunken : 'transparent',
        transition: 'background .15s',
      }}
    >
      <div
        draggable
        onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; onDragStart(group); }}
        onDragEnd={onDragEnd}
        onClick={onToggleExpand}
        style={{
          display: 'grid', gridTemplateColumns: '18px 14px 1fr auto auto',
          alignItems: 'center', gap: 8, padding: '10px 12px',
          cursor: 'pointer', position: 'relative',
        }}
      >
        <div style={{
          width: 16, height: 16, borderRadius: 5, flexShrink: 0,
          border: `1.5px solid ${TOKENS.violet}`,
          background: `oklch(from ${TOKENS.violet} 0.96 calc(c * 0.2) h)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: TOKENS.violet,
        }}>
          <Icon name="sparkleSm" size={9} stroke={2.4}/>
        </div>
        <Icon name={expanded ? 'chevDn' : 'chevRt'} size={12} style={{color: TOKENS.inkMuted}}/>
        <div style={{minWidth: 0}}>
          <div style={{
            fontSize: 12.5, fontWeight: 600, color: TOKENS.ink,
            lineHeight: 1.3, letterSpacing: -0.1,
            display: 'flex', alignItems: 'center', gap: 6,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {group.title}
            <span style={{
              fontSize: 9, fontWeight: 600, color: TOKENS.violet,
              background: `oklch(from ${TOKENS.violet} 0.96 calc(c * 0.25) h)`,
              padding: '2px 5px', borderRadius: 6, letterSpacing: 0.4, textTransform: 'uppercase',
              flexShrink: 0,
            }}>{group.subtasks.length} linked</span>
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 6, marginTop: 2}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 3, fontSize: 10.5, color: TOKENS.inkMuted}}>
              <div style={{width: 5, height: 5, borderRadius: 3, background: group.color}}/>
              {group.project}
            </div>
            <div style={{fontSize: 10.5, color: TOKENS.inkMuted}}>
              dependency chain
            </div>
          </div>
        </div>
        <div style={{
          fontSize: 10.5,
          color: TOKENS.inkMuted,
          whiteSpace: 'nowrap',
        }}>
          {noDue ? 'no date' : fmtDue(group.due)}
        </div>
        <div
          aria-label="Unprioritized"
          title="Drag into a priority lane to rank"
          style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            height: 24, padding: '0 8px', borderRadius: 6,
            border: `1px dashed ${TOKENS.line}`,
            color: TOKENS.inkFaint, fontSize: 11, lineHeight: 1,
            fontWeight: 500, letterSpacing: 0.2,
            background: 'transparent',
          }}
        >
          ?
        </div>
      </div>
      {expanded && (
        <div style={{
          padding: '4px 12px 12px 40px',
          borderTop: `1px dashed ${TOKENS.line}`,
        }}>
          <div style={{
            fontSize: 11, color: TOKENS.inkSoft,
            padding: '8px 10px 10px', lineHeight: 1.5,
            background: '#fff', borderRadius: 8,
            border: `1px solid ${TOKENS.line}`,
            marginBottom: 10,
            display: 'flex', alignItems: 'flex-start', gap: 8,
          }}>
            <Icon name="sparkleSm" size={12} stroke={2.2} style={{color: TOKENS.violet, marginTop: 1, flexShrink: 0}}/>
            <div><span style={{fontWeight: 600, color: TOKENS.ink}}>Why grouped: </span>{group.rationale}</div>
          </div>
          <div style={{position: 'relative'}}>
            {group.subtasks.map((sub, i) => (
              <div key={sub.id} style={{
                display: 'grid', gridTemplateColumns: '20px 1fr auto auto',
                alignItems: 'center', gap: 8, padding: '6px 0',
                position: 'relative',
              }}>
                <div style={{
                  width: 18, height: 18, borderRadius: 9,
                  background: '#fff', border: `1.5px solid ${TOKENS.violet}`,
                  color: TOKENS.violet, fontSize: 10, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  zIndex: 1,
                }}>{i + 1}</div>
                {i < group.subtasks.length - 1 && (
                  <div style={{
                    position: 'absolute', left: 9, top: 24, bottom: -6, width: 1.5,
                    background: TOKENS.violet, opacity: 0.3,
                  }}/>
                )}
                <div style={{
                  fontSize: 12, color: TOKENS.ink, fontWeight: 500,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>{sub.title}</div>
                <TinySource source={sub.source}/>
                <div style={{fontSize: 10.5, color: TOKENS.inkMuted, display: 'flex', alignItems: 'center', gap: 6}}>
                  {sub.duration && <span><Icon name="clock" size={10} style={{verticalAlign: -1}}/> {sub.duration}</span>}
                  {sub.due && <span>{fmtDue(sub.due)}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// A row in a Now/Next/Later bucket - denser, draggable for re-rank or move
const MatrixRow = ({ task, expanded, onToggleExpand, onDragStart, onDragOver, onDrop, onDragEnd, onWeight, onRemove, dragOver }) => {
  const noDue = !task.due;
  const isGroup = task.isGroup;
  return (
    <div
      style={{
        background: '#fff',
        border: `1px solid ${dragOver ? task.color : TOKENS.line}`,
        borderRadius: 10,
        marginBottom: 6,
        transition: 'border-color .12s',
        boxShadow: dragOver ? `0 0 0 2px oklch(from ${task.color} 0.92 calc(c * 0.4) h)` : 'none',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {isGroup && (
        <div style={{
          position: 'absolute', left: 0, top: 0, bottom: 0, width: 3,
          background: TOKENS.violet,
        }}/>
      )}
      <div
        draggable
        onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; onDragStart(task); }}
        onDragOver={(e) => { e.preventDefault(); onDragOver && onDragOver(task.id); }}
        onDrop={(e) => { e.preventDefault(); onDrop && onDrop(task.id); }}
        onDragEnd={onDragEnd}
        onClick={() => isGroup && onToggleExpand && onToggleExpand(task.id)}
        style={{
          display: 'grid',
          gridTemplateColumns: '14px 14px 1fr auto auto',
          alignItems: 'center', gap: 12,
          padding: '9px 12px',
          cursor: isGroup ? 'pointer' : 'grab',
        }}
      >
        <Icon name="drag" size={11} style={{color: TOKENS.inkFaint}}/>
        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          {isGroup
            ? <Icon name={expanded ? 'chevDn' : 'chevRt'} size={11} style={{color: TOKENS.violet}}/>
            : <div style={{width: 6, height: 6, borderRadius: 3, background: task.color}}/>}
        </div>
        <div style={{minWidth: 0}}>
          <div style={{
            fontSize: 12.5, fontWeight: 500, color: TOKENS.ink, lineHeight: 1.3, letterSpacing: -0.1,
            display: 'flex', alignItems: 'center', gap: 6,
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
          }}>
            {task.title}
            {isGroup && <Icon name="sparkleSm" size={10} style={{color: TOKENS.violet, flexShrink: 0}}/>}
          </div>
          <div style={{display: 'flex', alignItems: 'center', gap: 8, marginTop: 2}}>
            {!isGroup && (
              <div style={{display: 'flex', alignItems: 'center', gap: 4, minWidth: 0}}>
                <TinySource source={task.source}/>
                {task.project && (
                  <span style={{
                    fontSize: 10.5, color: TOKENS.inkMuted, fontWeight: 500,
                    letterSpacing: 0.1,
                    whiteSpace: 'nowrap',
                  }}>{task.project}</span>
                )}
              </div>
            )}
            {task.duration && <span style={{fontSize: 10.5, color: TOKENS.inkMuted}}>{task.duration}</span>}
            {isGroup && <span style={{fontSize: 10.5, color: TOKENS.violet}}>{task.subtasks.length}-step chain · click to open</span>}
          </div>
        </div>
        <div style={{
          fontSize: 10.5,
          color: TOKENS.inkMuted,
          whiteSpace: 'nowrap',
          minWidth: 64,
          textAlign: 'right',
          paddingRight: 4,
        }}>
          {noDue ? '-' : fmtDue(task.due)}
        </div>
        <PriorityControl weight={task.weight} onChange={(w) => onWeight(task.id, w)} compact/>
      </div>
      {isGroup && expanded && (
        <div style={{
          padding: '4px 14px 14px 40px',
          borderTop: `1px dashed ${TOKENS.line}`,
          background: TOKENS.bgSunken,
        }}>
          <div style={{
            fontSize: 11.5, color: TOKENS.inkSoft,
            padding: '8px 10px 10px', lineHeight: 1.5,
            background: '#fff', borderRadius: 8,
            border: `1px solid ${TOKENS.line}`,
            marginTop: 10, marginBottom: 10,
            display: 'flex', alignItems: 'flex-start', gap: 8,
          }}>
            <Icon name="sparkleSm" size={12} stroke={2.2} style={{color: TOKENS.violet, marginTop: 1, flexShrink: 0}}/>
            <div><span style={{fontWeight: 600, color: TOKENS.ink}}>Why grouped: </span>{task.rationale}</div>
          </div>
          <div style={{position: 'relative'}}>
            {task.subtasks.map((sub, i) => (
              <div key={sub.id} style={{
                display: 'grid', gridTemplateColumns: '20px 1fr auto auto',
                alignItems: 'center', gap: 10, padding: '6px 0',
                position: 'relative',
              }}>
                <div style={{
                  width: 18, height: 18, borderRadius: 9,
                  background: '#fff', border: `1.5px solid ${TOKENS.violet}`,
                  color: TOKENS.violet, fontSize: 10, fontWeight: 700,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  zIndex: 1,
                }}>{i + 1}</div>
                {i < task.subtasks.length - 1 && (
                  <div style={{
                    position: 'absolute', left: 9, top: 24, bottom: -6, width: 1.5,
                    background: TOKENS.violet, opacity: 0.3,
                  }}/>
                )}
                <div style={{
                  fontSize: 12.5, color: TOKENS.ink, fontWeight: 500,
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                }}>{sub.title}</div>
                <TinySource source={sub.source}/>
                <div style={{fontSize: 11, color: TOKENS.inkMuted, display: 'flex', alignItems: 'center', gap: 8}}>
                  {sub.duration && <span><Icon name="clock" size={10} style={{verticalAlign: -1}}/> {sub.duration}</span>}
                  {sub.due && <span>{fmtDue(sub.due)}</span>}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

// Bucket column header
const BucketHeader = ({ bucket, count, collapsed, onToggle }) => {
  const meta = BUCKET_META[bucket];
  return (
    <div
      onClick={onToggle}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onToggle && onToggle(); } }}
      title={collapsed ? `Expand ${meta.label}` : `Collapse ${meta.label}`}
      style={{
        display: 'flex', alignItems: 'baseline', gap: 10,
        padding: collapsed ? '4px 4px' : '0 4px 12px',
        cursor: onToggle ? 'pointer' : 'default',
        userSelect: 'none',
      }}
    >
      <div style={{
        width: 14, display: 'flex', alignItems: 'center', justifyContent: 'center',
        alignSelf: 'center', color: TOKENS.inkMuted,
        transform: collapsed ? 'rotate(-90deg)' : 'none',
        transition: 'transform .15s',
      }}>
        <Icon name="chevDn" size={14} stroke={2}/>
      </div>
      <div style={{
        width: 18, height: 8, borderRadius: 4, background: meta.accent,
        alignSelf: 'center',
      }}/>
      <div style={{
        fontSize: 15, fontWeight: 600,
        color: TOKENS.ink, letterSpacing: -0.3,
      }}>{meta.label}</div>
      <div style={{
        fontSize: 11.5, color: TOKENS.inkMuted,
      }}>{meta.sub}</div>
      <div style={{flex: 1}}/>
      <div style={{
        fontSize: 11.5, color: TOKENS.inkMuted, fontWeight: 500,
      }}>{count} {count === 1 ? 'task' : 'tasks'}</div>
    </div>
  );
};

// Empty drop zone
const DropZone = ({ active, label, hint }) => (
  <div style={{
    border: `1.5px dashed ${active ? TOKENS.blue : TOKENS.line}`,
    borderRadius: 10, padding: '20px 16px',
    textAlign: 'center', color: active ? TOKENS.blue : TOKENS.inkMuted,
    fontSize: 12, background: active ? `oklch(from ${TOKENS.blue} 0.97 calc(c * 0.2) h)` : 'transparent',
    transition: 'all .15s', marginBottom: 6,
  }}>
    <div style={{fontWeight: 500}}>{label}</div>
    {hint && <div style={{fontSize: 11, marginTop: 3, opacity: 0.85}}>{hint}</div>}
  </div>
);

// ─────────────────────── FILTER MENU (mirrors tasks page) ─────────────────

const FilterMenuSection = ({ label, value, onChange, options, last }) => (
  <div style={{
    padding: '10px 6px 8px',
    borderBottom: last ? 'none' : `1px solid ${TOKENS.line}`,
  }}>
    <div style={{
      fontSize: 10.5, color: TOKENS.inkMuted, fontWeight: 600,
      letterSpacing: 0.6, textTransform: 'uppercase',
      padding: '0 12px 6px',
    }}>{label}</div>
    {options.map(opt => {
      const active = value === opt.id;
      return (
        <button
          key={opt.id}
          onClick={() => onChange(opt.id)}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: 10,
            padding: '7px 12px', border: 'none',
            background: active ? `oklch(from ${TOKENS.blue} 0.97 calc(c * 0.2) h)` : 'transparent',
            fontFamily: 'inherit', cursor: 'pointer', textAlign: 'left',
            borderRadius: 8, marginBottom: 1,
            color: active ? TOKENS.blue : TOKENS.ink, fontSize: 13,
            fontWeight: active ? 500 : 400,
            transition: 'background .12s',
          }}
          onMouseEnter={e => { if (!active) e.currentTarget.style.background = TOKENS.bgSunken; }}
          onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
        >
          <span style={{
            width: 14, height: 14, flexShrink: 0, borderRadius: 999,
            border: `1.5px solid ${active ? TOKENS.blue : TOKENS.inkFaint}`,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            {active && <span style={{
              width: 6, height: 6, borderRadius: 999, background: TOKENS.blue,
            }}/>}
          </span>
          {opt.icon && <Icon name={opt.icon} size={13} stroke={2} style={{color: TOKENS.inkSoft}}/>}
          {opt.dot && <span style={{
            width: 8, height: 8, borderRadius: 4, background: opt.dot,
            display: 'inline-block', flexShrink: 0,
          }}/>}
          <span style={{flex: 1}}>{opt.label}</span>
          {opt.count != null && (
            <span style={{
              fontSize: 11, color: TOKENS.inkMuted, fontWeight: 500,
            }}>{opt.count}</span>
          )}
        </button>
      );
    })}
  </div>
);

// ─────────────────────── EMPTY (no sync yet) ──────────────────────────────

const PriorityEmpty = () => {
  const goToTasks = () => {
    try { window.dispatchEvent(new CustomEvent('horizon-nav', { detail: { screen: 'tasks' } })); } catch {}
  };
  return (
    <Page title="Prioritize">
      <div style={{
        maxWidth: 420, margin: '140px auto 0', padding: '40px 28px',
        textAlign: 'center',
      }}>
        <div style={{fontSize: 17, fontWeight: 600, color: TOKENS.ink, letterSpacing: -0.2}}>
          Nothing to prioritize yet
        </div>
        <button
          onClick={goToTasks}
          style={{
            marginTop: 20,
            border: 'none', background: TOKENS.ink, color: '#fff',
            padding: '8px 16px', borderRadius: 20,
            fontSize: 12.5, fontFamily: 'inherit', fontWeight: 600,
            letterSpacing: -0.1, cursor: 'pointer',
          }}
        >
          Go to Tasks
        </button>
      </div>
    </Page>
  );
};

// ─────────────────────── STATE HOOK ──────────────────────────────────────
//
// Lifted to App so the rail can host the inbox sidebar alongside the matrix
// (mirroring how the calendar's chat slot lives in the rail).

const usePriorityState = () => {
  const [hasSynced, setHasSynced] = React.useState(() => {
    try { return localStorage.getItem('horizon-has-synced') === '1'; } catch { return false; }
  });
  React.useEffect(() => {
    const tick = () => {
      try { setHasSynced(localStorage.getItem('horizon-has-synced') === '1'); } catch {}
    };
    window.addEventListener('storage', tick);
    const id = setInterval(tick, 500);
    return () => { window.removeEventListener('storage', tick); clearInterval(id); };
  }, []);

  const [items, setItems]   = React.useState(PRIORITY_SEED);
  const [selected, setSelected] = React.useState({});
  const [query, setQuery]   = React.useState('');
  const [expanded, setExpanded] = React.useState({});
  // Per-bucket collapse state. Buckets fold to a thin summary strip when
  // collapsed so the user can focus on one column at a time. They can still
  // be drop targets while collapsed (auto-expand on hover during drag).
  const [collapsedBuckets, setCollapsedBuckets] = React.useState({});
  const toggleBucket = (b) => setCollapsedBuckets(c => ({...c, [b]: !c[b]}));
  const [drag, setDrag]     = React.useState(null);
  const [dragOverBucket, setDragOverBucket] = React.useState(null);
  const [dragOverItem, setDragOverItem] = React.useState(null);

  // Auto-rank state machine: idle → analyzing → placing → done.
  // `placedIds` accumulates as the staggered move animates row-by-row, so
  // the matrix and inbox can render the in-flight transition.
  const [rankPhase, setRankPhase] = React.useState('idle');
  const [placedIds, setPlacedIds] = React.useState(new Set());
  const hasRanked = items.some(it => it.bucket !== 'inbox');

  const runAutoRank = () => {
    if (rankPhase !== 'idle' && rankPhase !== 'done') return;
    setRankPhase('analyzing');
    setPlacedIds(new Set());

    // Step 1: collapse subtasks marked '__group:<id>' into a real group row.
    // We compute the post-collapse list now, then animate placements on it.
    const groupBuckets = {};
    items.forEach(it => {
      if (typeof it.target === 'string' && it.target.startsWith('__group:')) {
        const gid = it.target.slice('__group:'.length);
        (groupBuckets[gid] = groupBuckets[gid] || []).push(it.id);
      }
    });
    const subtaskIds = new Set(Object.values(groupBuckets).flat());
    const groupRows = Object.keys(groupBuckets).map(gid => {
      if (gid === 'g-deck') return { ...DECK_GROUP };
      return null;
    }).filter(Boolean);
    const collapsed = items.filter(it => !subtaskIds.has(it.id)).concat(groupRows);

    // Order placements: NOW first (highest weight first), then NEXT, then LATER.
    const bucketOrder = { now: 0, next: 1, later: 2, inbox: 3 };
    const queue = collapsed
      .filter(it => it.target && it.target !== 'inbox' && !(typeof it.target === 'string' && it.target.startsWith('__group:')))
      .slice()
      .sort((a, b) => {
        const ba = bucketOrder[a.target] - bucketOrder[b.target];
        if (ba !== 0) return ba;
        return (b.targetWeight || 1) - (a.targetWeight || 1);
      });

    setTimeout(() => {
      setRankPhase('placing');
      // Apply the collapse first so the group row exists in the inbox briefly
      // before being moved to its target bucket by the staggered queue below.
      setItems(collapsed);
      // Auto-expand the dependency group as it lands so the rationale is visible.
      setExpanded(e => ({ ...e, 'g-deck': true }));
      queue.forEach((it, i) => {
        setTimeout(() => {
          setItems(its => its.map(x => x.id === it.id
            ? { ...x, bucket: it.target, weight: it.targetWeight || x.weight }
            : x));
          setPlacedIds(p => { const n = new Set(p); n.add(it.id); return n; });
          if (i === queue.length - 1) {
            setTimeout(() => setRankPhase('done'), 240);
          }
        }, i * 110);
      });
    }, 900);
  };

  const resetRank = () => {
    setRankPhase('idle');
    setPlacedIds(new Set());
    setItems(PRIORITY_SEED);
    setExpanded({});
  };

  const [sourceFilter, setSourceFilter] = React.useState('all');
  const [typeFilter, setTypeFilter] = React.useState('all');
  const [dueFilter, setDueFilter] = React.useState('all');
  const [durationFilter, setDurationFilter] = React.useState('all');

  const byBucket = React.useMemo(() => {
    const out = { inbox: [], now: [], next: [], later: [] };
    items.forEach(it => { out[it.bucket].push(it); });
    Object.keys(out).forEach(b => out[b].sort(prioritySort));
    return out;
  }, [items]);

  const moveTo = (ids, bucket) => {
    setItems(its => its.map(it => ids.includes(it.id) ? {...it, bucket} : it));
    setSelected({});
  };
  const setWeight = (id, w) => {
    setItems(its => its.map(it => it.id === id ? {...it, weight: w} : it));
  };
  const removeFromMatrix = (id) => moveTo([id], 'inbox');
  // Permanently remove items from the priority list. Used by the bulk-action
  // bar - subtasks of a group row are also pulled if the group is selected.
  const deleteItems = (ids) => {
    const idSet = new Set(ids);
    setItems(its => its.filter(it => !idSet.has(it.id)));
    setSelected({});
  };
  const toggleExpand = (id) => setExpanded(e => ({...e, [id]: !e[id]}));
  const toggleSel = (id) => setSelected(s => ({...s, [id]: !s[id]}));
  const clearSel  = () => setSelected({});
  const clearFilters = () => {
    setQuery(''); setSourceFilter('all'); setTypeFilter('all');
    setDueFilter('all'); setDurationFilter('all');
  };

  const onDragStart = (it) => { setDrag(it); };
  const onDragEnd   = () => { setDrag(null); setDragOverBucket(null); setDragOverItem(null); };

  return {
    hasSynced,
    items, setItems, selected, query, setQuery, expanded,
    collapsedBuckets, toggleBucket,
    drag, dragOverBucket, setDragOverBucket, dragOverItem, setDragOverItem,
    sourceFilter, setSourceFilter, typeFilter, setTypeFilter,
    dueFilter, setDueFilter, durationFilter, setDurationFilter,
    byBucket, moveTo, setWeight, removeFromMatrix, deleteItems, toggleExpand,
    toggleSel, clearSel, clearFilters,
    onDragStart, onDragEnd,
    rankPhase, placedIds, hasRanked, runAutoRank, resetRank,
  };
};

// ─────────────────────── AUTO-RANK BUTTON ────────────────────────────────
//
// The header CTA on the prioritize screen. Three visual states:
//   idle      → pill with sparkle icon + "Auto-rank" label, four-color dot row
//   analyzing → pill swaps to "Analyzing tasks…" with a four-color spinning ring
//   placing   → pill shows "Placing N of M" with a progress fill underneath
//   done      → pill turns into a subtle "Re-rank" / "Reset" pair
//
// The four-color accent row is a quiet nod to the connected sources
// (Gmail / Asana / Tasks / dependency-detection) - it's a row of four 6px
// dots, not a brand mark.

const FOUR_COLOR_DOTS = [GOOGLE_BLUE, GOOGLE_RED, GOOGLE_YELLOW, GOOGLE_GREEN];

const AutoRankButton = ({ phase, onRun, onReset, totalToPlace, placedCount }) => {
  const isWorking = phase === 'analyzing' || phase === 'placing';
  const isDone    = phase === 'done';

  // Once ranking is complete, the button retires - the matrix itself is the
  // confirmation. No reset CTA: re-running auto-rank from a sorted state
  // doesn't have a meaningful definition here.
  if (isDone) return null;

  return (
    <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
      <style>{`
        @keyframes arSpin { to { transform: rotate(360deg); } }
        @keyframes arDotPulse {
          0%, 100% { transform: scale(1);   opacity: 0.55; }
          50%      { transform: scale(1.4); opacity: 1;    }
        }
        @keyframes arShine {
          0%   { transform: translateX(-120%); }
          100% { transform: translateX(220%);  }
        }
        @keyframes arPopIn {
          from { opacity: 0; transform: translateY(2px); }
          to   { opacity: 1; transform: none; }
        }
      `}</style>

      <button
        onClick={isWorking ? null : onRun}
        disabled={isWorking}
        style={{
          position: 'relative', overflow: 'hidden',
          border: `1px solid ${isWorking ? TOKENS.line : TOKENS.ink}`,
          background: isWorking ? '#fff' : TOKENS.ink,
          color: isWorking ? TOKENS.inkSoft : '#fff',
          padding: '8px 16px 8px 14px', borderRadius: 999,
          fontSize: 12.5, fontFamily: 'inherit', fontWeight: 600,
          letterSpacing: -0.1,
          cursor: isWorking ? 'default' : 'pointer',
          display: 'inline-flex', alignItems: 'center', gap: 9,
          transition: 'background .2s, color .2s, border-color .2s',
          minWidth: 152, justifyContent: 'center',
        }}
      >
        {/* Idle: subtle moving sheen across the dark pill */}
        {phase === 'idle' && (
          <span aria-hidden style={{
            position: 'absolute', inset: 0, pointerEvents: 'none',
            background: 'linear-gradient(100deg, transparent 30%, rgba(255,255,255,.18) 50%, transparent 70%)',
            animation: 'arShine 3.4s ease-in-out infinite',
          }}/>
        )}

        {phase === 'idle' && (
          <span style={{position: 'relative', zIndex: 1}}>Auto-rank inbox</span>
        )}

        {phase === 'analyzing' && (
          <>
            <FourColorRing size={14}/>
            <span>Analyzing tasks…</span>
          </>
        )}

        {phase === 'placing' && (
          <>
            <FourColorRing size={14}/>
            <span>Placing {placedCount} of {totalToPlace}</span>
          </>
        )}

        {/* Placing: progress fill bar across the bottom */}
        {phase === 'placing' && (
          <span aria-hidden style={{
            position: 'absolute', left: 0, bottom: 0, height: 2,
            width: `${Math.round((placedCount / Math.max(1, totalToPlace)) * 100)}%`,
            background: `linear-gradient(90deg, ${GOOGLE_BLUE}, ${GOOGLE_RED}, ${GOOGLE_YELLOW}, ${GOOGLE_GREEN})`,
            transition: 'width .2s ease',
          }}/>
        )}
      </button>
    </div>
  );
};

// Four-color spinning ring - a 14px conic-gradient ring on a white core.
const FourColorRing = ({ size = 14 }) => (
  <span style={{
    width: size, height: size, borderRadius: '50%', flexShrink: 0,
    background: `conic-gradient(${GOOGLE_BLUE}, ${GOOGLE_RED}, ${GOOGLE_YELLOW}, ${GOOGLE_GREEN}, ${GOOGLE_BLUE})`,
    animation: 'arSpin 0.9s linear infinite',
    position: 'relative',
    display: 'inline-block',
  }}>
    <span style={{
      position: 'absolute', inset: 3, borderRadius: '50%', background: '#fff',
    }}/>
  </span>
);

// ─────────────────────── MAIN SCREEN ──────────────────────────────────────

const PriorityScreen = ({ priState }) => {
  if (!priState.hasSynced) return <PriorityEmpty/>;

  const {
    items, selected, query, expanded,
    collapsedBuckets, toggleBucket,
    drag, dragOverBucket, setDragOverBucket, dragOverItem, setDragOverItem,
    sourceFilter, typeFilter, dueFilter, durationFilter,
    byBucket, moveTo, setWeight, removeFromMatrix, toggleExpand,
    toggleSel, clearSel,
    onDragStart, onDragEnd,
    rankPhase, placedIds, hasRanked, runAutoRank, resetRank,
  } = priState;

  const selectedIds = Object.keys(selected).filter(id => selected[id]);

  // How many inbox items will move when Auto-rank runs. Subtasks tagged
  // '__group:<id>' collapse to a single group placement, so count once per
  // group plus all the standalone non-inbox-target items.
  const groupTargets = new Set();
  let standaloneCount = 0;
  items.forEach(it => {
    if (typeof it.target === 'string' && it.target.startsWith('__group:')) {
      groupTargets.add(it.target);
    } else if (it.target && it.target !== 'inbox') {
      standaloneCount += 1;
    }
  });
  const totalToPlace = standaloneCount + groupTargets.size;
  const placedCount = placedIds.size;

  const onBucketDrop = (bucket) => {
    if (!drag) return;
    if (selectedIds.includes(drag.id) && selectedIds.length > 1) {
      moveTo(selectedIds, bucket);
    } else {
      moveTo([drag.id], bucket);
    }
    onDragEnd();
  };
  const onItemDrop = (overId) => {
    if (!drag || drag.id === overId) return;
    const target = items.find(i => i.id === overId);
    if (!target) return onDragEnd();
    if (target.bucket === drag.bucket) {
      // Drop onto a row in the same bucket: adopt that row's priority weight
      // so the dragged row slots into the same priority tier (and re-sorts
      // accordingly via prioritySort). Due date is not copied - that belongs
      // to the task itself.
      priState.setItems(its => its.map(it => it.id === drag.id ? {...it, weight: target.weight} : it));
    } else {
      // Cross-bucket drop: move into the target bucket and adopt its weight,
      // so e.g. dragging onto a w=1 row in Later lands at w=1 in Later.
      priState.setItems(its => its.map(it => it.id === drag.id ? {...it, bucket: target.bucket, weight: target.weight} : it));
      clearSel();
    }
    onDragEnd();
  };

  // ─── default 2-pane view (matrix dominant, inbox as sidebar) ─────────
  const prioritizeSubtitle =
    rankPhase === 'idle' && totalToPlace > 0
      ? 'Tasks are waiting to be sorted into Now / Next / Later'
      : rankPhase === 'analyzing'
        ? 'Reading due dates, dependencies and project context'
        : rankPhase === 'placing'
          ? 'Sorting into Now, Next and Later'
          : 'Drag between buckets to fine-tune';
  return (
    <Page
      title={
        <span style={{display: 'inline-flex', alignItems: 'center', gap: 12}}>
          <Icon name="sliders" size={22} style={{color: TOKENS.inkSoft, flexShrink: 0}}/>
          <span>Prioritize</span>
        </span>
      }
      subtitle={prioritizeSubtitle}
      action={
        <AutoRankButton
          phase={rankPhase}
          onRun={runAutoRank}
          onReset={resetRank}
          totalToPlace={totalToPlace}
          placedCount={placedCount}
        />
      }
    >
      <style>{`
        @keyframes priorityIn { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
        @keyframes filterIn { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
      `}</style>

      <div style={{
        display: 'flex', height: '100%', minHeight: 0,
      }}>

        {/* PRIORITY MATRIX - full width; inbox now lives in the left rail */}
        <div style={{
          flex: 1, display: 'flex', flexDirection: 'column',
          minWidth: 0, minHeight: 0,
          background: '#fff',
        }}>

          <div style={{flex: 1, overflow: 'auto', padding: '20px 28px 64px', minHeight: 0}}>
            {(['now', 'next', 'later']).map(bucket => {
              const meta = BUCKET_META[bucket];
              const list = byBucket[bucket];
              const isOver = dragOverBucket === bucket;
              const isCollapsed = !!collapsedBuckets[bucket] && !isOver;
              return (
                <div key={bucket}
                  onDragOver={(e) => { e.preventDefault(); setDragOverBucket(bucket); }}
                  onDragLeave={() => setDragOverBucket(b => b === bucket ? null : b)}
                  onDrop={(e) => { e.preventDefault(); onBucketDrop(bucket); }}
                  style={{
                    marginBottom: isCollapsed ? 8 : 22,
                    padding: isCollapsed ? '6px 14px' : '14px 14px 8px',
                    borderRadius: 14,
                    background: isOver ? meta.tintHover : (isCollapsed ? TOKENS.bgSunken : 'transparent'),
                    border: `1.5px ${isOver ? 'solid' : 'dashed'} ${isOver ? meta.accent : TOKENS.line}`,
                    transition: 'background .15s, border-color .15s, padding .15s, margin .15s',
                  }}
                >
                  <BucketHeader bucket={bucket} count={list.length}
                    collapsed={isCollapsed}
                    onToggle={() => toggleBucket(bucket)}/>
                  {!isCollapsed && (list.length === 0 ? (
                    <DropZone active={isOver}
                      label={isOver
                        ? `Drop here for ${meta.label.toLowerCase()}`
                        : (rankPhase === 'idle' && !hasRanked
                            ? `Empty - Auto-rank or drag here`
                            : `Drop here for ${meta.label.toLowerCase()}`)}
                      hint={isOver ? 'Release to move' : null}/>
                  ) : (
                    list.map(it => (
                      <MatrixRow key={it.id} task={it}
                        expanded={!!expanded[it.id]}
                        onToggleExpand={toggleExpand}
                        onDragStart={onDragStart} onDragEnd={onDragEnd}
                        onDragOver={setDragOverItem} onDrop={onItemDrop}
                        dragOver={dragOverItem === it.id}
                        onWeight={setWeight} onRemove={removeFromMatrix}/>
                    ))
                  ))}
                </div>
              );
            })}
          </div>
        </div>

      </div>
    </Page>
  );
};

// ─────────────────────── INBOX PANEL ─────────────────────────────────────
//
// Lives in the left rail when prioritize is active (mirrors the chat slot
// on calendar). Reads + mutates the same priState the matrix uses.

const PriorityInbox = ({ priState }) => {
  const {
    selected, query, setQuery, expanded,
    sourceFilter, setSourceFilter, typeFilter, setTypeFilter,
    dueFilter, setDueFilter, durationFilter, setDurationFilter,
    byBucket, moveTo, setWeight, deleteItems, toggleExpand,
    toggleSel, clearSel, clearFilters,
    onDragStart, onDragEnd,
  } = priState;

  const [filtersOpen, setFiltersOpen] = React.useState(false);
  const filterMenuRef = React.useRef(null);
  React.useEffect(() => {
    if (!filtersOpen) return;
    const handler = (e) => {
      if (filterMenuRef.current && !filterMenuRef.current.contains(e.target)) {
        setFiltersOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [filtersOpen]);

  // Inbox filtering - same dimensions as tasks page
  const matchesQuery = (it) => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    if (it.title.toLowerCase().includes(q)) return true;
    if (it.isGroup && it.subtasks.some(s => s.title.toLowerCase().includes(q))) return true;
    return false;
  };
  const matchesFilters = (it) => {
    if (sourceFilter !== 'all' && it.source && it.source !== sourceFilter) return false;
    if (sourceFilter !== 'all' && !it.source) return false;
    if (typeFilter !== 'all'   && it.project !== typeFilter)   return false;
    if (dueFilter !== 'all'    && dueBucketIso(it.due) !== dueFilter) return false;
    if (durationFilter !== 'all' && durationBucket(it.duration) !== durationFilter) return false;
    return true;
  };

  const inboxVisible   = byBucket.inbox.filter(matchesQuery).filter(matchesFilters);
  const inboxNoDate    = inboxVisible.filter(it => !it.due);
  const inboxScheduled = inboxVisible.filter(it => !!it.due);

  const sourceCounts = { all: byBucket.inbox.length, gmail: 0, asana: 0, gtasks: 0 };
  const typeCounts   = { all: byBucket.inbox.length, Work: 0, Personal: 0, Social: 0 };
  byBucket.inbox.forEach(t => {
    if (t.source) sourceCounts[t.source] = (sourceCounts[t.source] || 0) + 1;
    if (t.project) typeCounts[t.project] = (typeCounts[t.project] || 0) + 1;
  });

  const activeFilterCount =
    (sourceFilter !== 'all' ? 1 : 0) +
    (typeFilter !== 'all' ? 1 : 0) +
    (dueFilter !== 'all' ? 1 : 0) +
    (durationFilter !== 'all' ? 1 : 0);
  const anyFilterActive = query.trim() || activeFilterCount > 0;

  const selectedIds = Object.keys(selected).filter(id => selected[id]);

  return (
    <>
      <style>{`
        @keyframes priorityIn { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
        @keyframes filterIn { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }
      `}</style>
<div style={{
  display: 'flex', flexDirection: 'column',
  minWidth: 0, minHeight: 0,
  background: TOKENS.bg,
}}>
  <div style={{
    padding: '20px 18px 14px',
    borderBottom: `1px solid ${TOKENS.line}`, flexShrink: 0,
  }}>
    <div style={{display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 12}}>
      <Icon name="inbox" size={15} style={{color: TOKENS.inkSoft, alignSelf: 'center'}}/>
      <div style={{fontSize: 14, fontWeight: 600, letterSpacing: -0.2}}>Inbox</div>
      <div style={{fontSize: 11.5, color: TOKENS.inkMuted}}>
        {inboxVisible.length} of {byBucket.inbox.length}
      </div>
      <div style={{flex: 1}}/>
    </div>

    {/* Search + filter side-by-side */}
    <div style={{display: 'flex', alignItems: 'center', gap: 6}}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 6,
        border: `1px solid ${TOKENS.line}`, background: '#fff',
        borderRadius: 999, padding: '5px 10px', flex: 1, minWidth: 0,
      }}>
        <Icon name="search" size={12} style={{color: TOKENS.inkMuted, flexShrink: 0}}/>
        <input
          value={query}
          onChange={e => setQuery(e.target.value)}
          placeholder="Search inbox"
          style={{
            border: 'none', outline: 'none', background: 'transparent',
            fontFamily: 'inherit', fontSize: 12, color: TOKENS.ink,
            flex: 1, padding: 0, minWidth: 0,
          }}
        />
        {query && (
          <button onClick={() => setQuery('')} style={{
            border: 'none', background: 'transparent', cursor: 'pointer',
            color: TOKENS.inkMuted, padding: 0, display: 'flex',
          }}><Icon name="x" size={11}/></button>
        )}
      </div>
      <div ref={filterMenuRef} style={{position: 'relative', flexShrink: 0}}>
        <button
          onClick={() => setFiltersOpen(o => !o)}
          style={{
            border: `1px solid ${activeFilterCount > 0 ? TOKENS.ink : TOKENS.line}`,
            background: activeFilterCount > 0 ? TOKENS.ink : '#fff',
            color: activeFilterCount > 0 ? '#fff' : TOKENS.inkSoft,
            padding: '5px 10px', borderRadius: 999,
            fontSize: 12, fontFamily: 'inherit', fontWeight: 500,
            cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 5,
            transition: 'all .15s',
          }}
        >
          <Icon name="sliders" size={12} stroke={2}/>
          {activeFilterCount > 0 && (
            <span style={{
              background: 'rgba(255,255,255,.22)', color: '#fff',
              fontSize: 10, fontWeight: 700, padding: '1px 6px',
              borderRadius: 999, lineHeight: 1.5,
            }}>{activeFilterCount}</span>
          )}
          <Icon name="chevDn" size={11} stroke={2}/>
        </button>
        {filtersOpen && (
          <div style={{
            position: 'absolute', top: 'calc(100% + 8px)', right: 0,
            width: 300, background: '#fff', borderRadius: 14,
            border: `1px solid ${TOKENS.line}`,
            boxShadow: '0 12px 40px rgba(0,0,0,.12)',
            zIndex: 40, padding: '6px 0',
            animation: 'filterIn .15s ease',
            maxHeight: 'calc(100vh - 200px)', overflow: 'auto',
          }}>
            <FilterMenuSection
              label="Source"
              value={sourceFilter}
              onChange={setSourceFilter}
              options={[
                { id: 'all',    label: 'All sources', count: sourceCounts.all },
                { id: 'gmail',  label: 'Gmail',  icon: 'mail',   count: sourceCounts.gmail },
                { id: 'asana',  label: 'Asana',  icon: 'asana',  count: sourceCounts.asana },
                { id: 'gtasks', label: 'Tasks',  icon: 'gtasks', count: sourceCounts.gtasks },
              ]}
            />
            <FilterMenuSection
              label="Type"
              value={typeFilter}
              onChange={setTypeFilter}
              options={[
                { id: 'all',      label: 'All types',  count: typeCounts.all },
                { id: 'Work',     label: 'Work',       dot: TOKENS.blue,  count: typeCounts.Work },
                { id: 'Personal', label: 'Personal',   dot: TOKENS.amber, count: typeCounts.Personal },
                { id: 'Social',   label: 'Social',     dot: TOKENS.rose,  count: typeCounts.Social },
              ]}
            />
            <FilterMenuSection
              label="Due date"
              value={dueFilter}
              onChange={setDueFilter}
              options={[
                { id: 'all',      label: 'Any time' },
                { id: 'today',    label: 'Today' },
                { id: 'thisWeek', label: 'This week' },
                { id: 'nextWeek', label: 'Next week' },
                { id: 'none',     label: 'No due date' },
              ]}
            />
            <FilterMenuSection
              label="Duration"
              value={durationFilter}
              onChange={setDurationFilter}
              options={[
                { id: 'all',    label: 'Any duration' },
                { id: 'quick',  label: 'Quick (≤ 20m)' },
                { id: 'medium', label: 'Medium (20m–1h)' },
                { id: 'long',   label: 'Long (> 1h)' },
                { id: 'none',   label: 'Unestimated' },
              ]}
              last
            />
            {activeFilterCount > 0 && (
              <div style={{
                padding: '8px 14px', borderTop: `1px solid ${TOKENS.line}`,
                display: 'flex', justifyContent: 'flex-end',
              }}>
                <button onClick={() => {
                  setSourceFilter('all'); setTypeFilter('all');
                  setDueFilter('all'); setDurationFilter('all');
                }} style={{
                  border: 'none', background: 'transparent', color: TOKENS.blue,
                  fontSize: 12, fontFamily: 'inherit', fontWeight: 500, cursor: 'pointer',
                  padding: '4px 6px',
                }}>Reset filters</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
    {anyFilterActive && (
      <div style={{marginTop: 8, display: 'flex', justifyContent: 'flex-end'}}>
        <button onClick={clearFilters} style={{
          border: 'none', background: 'transparent', color: TOKENS.blue,
          fontSize: 11.5, fontFamily: 'inherit', fontWeight: 500, cursor: 'pointer',
          padding: '2px 4px',
        }}>Clear all</button>
      </div>
    )}
  </div>

  {/* Bulk-action bar */}
  {selectedIds.length > 0 && (
    <div style={{
      padding: '10px 12px',
      background: TOKENS.ink, color: '#fff',
      display: 'flex', alignItems: 'center', gap: 8,
      fontSize: 11.5, flexShrink: 0, flexWrap: 'wrap',
      animation: 'priorityIn .2s ease',
    }}>
      <span><b>{selectedIds.length}</b> selected</span>
      <div style={{flex: 1}}/>
      {(['now', 'next', 'later']).map(b => (
        <button key={b} onClick={() => moveTo(selectedIds, b)} style={{
          border: 'none', background: 'rgba(255,255,255,.14)', color: '#fff',
          padding: '5px 9px', borderRadius: 999, fontSize: 11, fontWeight: 600,
          fontFamily: 'inherit', cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', gap: 4,
        }}>
          <div style={{width: 5, height: 5, borderRadius: 3, background: BUCKET_META[b].accent}}/>
          {BUCKET_META[b].label}
        </button>
      ))}
      {/* Vertical separator before destructive action */}
      <div style={{
        width: 1, height: 16, background: 'rgba(255,255,255,.18)', margin: '0 2px',
      }}/>
      <button
        onClick={() => deleteItems(selectedIds)}
        title={`Delete ${selectedIds.length} task${selectedIds.length === 1 ? '' : 's'}`}
        style={{
          border: 'none', background: 'rgba(255,255,255,.14)',
          color: '#fff', padding: '5px 9px', borderRadius: 999,
          fontSize: 11, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', gap: 5,
          transition: 'background .12s, color .12s',
        }}
        onMouseEnter={e => {
          e.currentTarget.style.background = 'oklch(0.62 0.16 25)';
        }}
        onMouseLeave={e => {
          e.currentTarget.style.background = 'rgba(255,255,255,.14)';
        }}
      >
        <Icon name="trash" size={12} stroke={1.8}/>
        Delete
      </button>
      <button onClick={clearSel} title="Clear" style={{
        border: 'none', background: 'transparent', color: 'rgba(255,255,255,.7)',
        padding: 4, cursor: 'pointer', display: 'flex',
      }}><Icon name="x" size={13}/></button>
    </div>
  )}

  {/* Inbox body */}
  <div style={{flex: 1, overflow: 'auto', minHeight: 0}}>
    {inboxVisible.length === 0 ? (
      <div style={{
        margin: '24px 16px', padding: '32px 18px', textAlign: 'center',
        background: '#fff', border: `1px dashed ${TOKENS.line}`,
        borderRadius: 12, color: TOKENS.inkMuted, fontSize: 12,
      }}>
        Inbox empty.
      </div>
    ) : (
      <>
        {inboxScheduled.length > 0 && (
          <>
            <div style={{
              padding: '10px 14px 4px', fontSize: 10,
              color: TOKENS.inkMuted, fontWeight: 600,
              letterSpacing: 0.6, textTransform: 'uppercase',
            }}>With deadline · {inboxScheduled.length}</div>
            <div style={{background: '#fff'}}>
              {inboxScheduled.map(it => (
                it.isGroup ? (
                  <GroupRow key={it.id} group={it}
                    expanded={!!expanded[it.id]}
                    onToggleExpand={() => toggleExpand(it.id)}
                    onDragStart={onDragStart} onDragEnd={onDragEnd}/>
                ) : (
                  <InboxTaskRow key={it.id} task={it}
                    selected={!!selected[it.id]} onToggle={toggleSel}
                    onDragStart={onDragStart} onDragEnd={onDragEnd}
                    onWeight={setWeight}/>
                )
              ))}
            </div>
          </>
        )}
        {inboxNoDate.length > 0 && (
          <>
            <div style={{
              padding: '14px 14px 4px', fontSize: 10,
              color: TOKENS.inkMuted, fontWeight: 600,
              letterSpacing: 0.6, textTransform: 'uppercase',
            }}>
              No deadline · {inboxNoDate.length}
            </div>
            <div style={{background: '#fff'}}>
              {inboxNoDate.map(it => (
                it.isGroup ? (
                  <GroupRow key={it.id} group={it}
                    expanded={!!expanded[it.id]}
                    onToggleExpand={() => toggleExpand(it.id)}
                    onDragStart={onDragStart} onDragEnd={onDragEnd}/>
                ) : (
                  <InboxTaskRow key={it.id} task={it}
                    selected={!!selected[it.id]} onToggle={toggleSel}
                    onDragStart={onDragStart} onDragEnd={onDragEnd}
                    onWeight={setWeight}/>
                )
              ))}
            </div>
          </>
        )}
      </>
    )}
  </div>
</div>

    </>
  );
};

Object.assign(window, { PriorityScreen, PriorityInbox, usePriorityState });
