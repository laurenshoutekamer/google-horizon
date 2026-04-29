// Tasks screen - raw dump from connected sources.
// Sorted by import order. Users can search, filter by source / type,
// and mass-select. Prioritization happens on a separate screen.

const SEED_TASKS = [
  // Asana - work projects
  { id: 't1',  title: 'Finalize Q3 board deck',                     project: 'Work',     color: TOKENS.blue,  duration: '2h',   source: 'asana',  due: 'Thu' },
  { id: 't2',  title: 'Review Acme contract redlines',              project: 'Work',     color: TOKENS.blue,  duration: null,   source: 'gmail',  due: 'Wed' },
  { id: 't3',  title: 'Reply to Maya re: hiring loop feedback',     project: 'Work',     color: TOKENS.blue,  duration: '20m',  source: 'gmail',  due: null },
  { id: 't4',  title: 'Ship the PR-review checklist',               project: 'Work',     color: TOKENS.blue,  duration: null,   source: 'asana',  due: null },
  { id: 't5',  title: 'Draft 2026 OKRs',                            project: 'Work',     color: TOKENS.blue,  duration: '1.5h', source: 'asana',  due: 'Fri' },
  { id: 't6',  title: 'Book flights for Lisbon offsite',            project: 'Personal', color: TOKENS.amber, duration: '20m',  source: 'gmail',  due: 'this week' },
  { id: 't7',  title: 'Schedule annual physical',                   project: 'Personal', color: TOKENS.amber, duration: null,   source: 'gtasks', due: null },
  { id: 't8',  title: 'Renew car registration',                     project: 'Personal', color: TOKENS.amber, duration: '15m',  source: 'gtasks', due: 'today' },
  { id: 't9',  title: 'Plan birthday dinner for Mira',              project: 'Social',   color: TOKENS.rose,  duration: null,   source: 'gtasks', due: null },
  { id: 't10', title: 'Re: quick question',                         project: 'Work',     color: TOKENS.blue,  duration: null,   source: 'gmail',  due: null },
  { id: 't11', title: 'FW: invoice #4471 - needs approval',         project: 'Work',     color: TOKENS.blue,  duration: null,   source: 'gmail',  due: null },
  { id: 't12', title: 'Re: lunch next week?',                       project: 'Social',   color: TOKENS.rose,  duration: null,   source: 'gmail',  due: null },
  { id: 't13', title: 'Confirm dentist appointment',                project: 'Personal', color: TOKENS.amber, duration: '5m',   source: 'gmail',  due: 'Tue' },
  { id: 't14', title: 'Re: thoughts on the deck?',                  project: 'Work',     color: TOKENS.blue,  duration: null,   source: 'gmail',  due: null },
  { id: 't15', title: 'Travel insurance - pls review',              project: 'Personal', color: TOKENS.amber, duration: null,   source: 'gmail',  due: null },
  { id: 't16', title: 'Action required: 401k enrollment',           project: 'Personal', color: TOKENS.amber, duration: null,   source: 'gmail',  due: 'next week' },
  { id: 't17', title: 'asana#2341',                                 project: 'Work',     color: TOKENS.blue,  duration: null,   source: 'asana',  due: null },
  { id: 't18', title: 'Onboarding doc for new hire',                project: 'Work',     color: TOKENS.blue,  duration: null,   source: 'asana',  due: null },
  { id: 't19', title: 'Q4 hiring plan - first draft',               project: 'Work',     color: TOKENS.blue,  duration: '1h',   source: 'asana',  due: null },
  { id: 't20', title: 'Vendor renewal: Notion',                     project: 'Work',     color: TOKENS.blue,  duration: null,   source: 'asana',  due: null },
  { id: 't21', title: 'Replace screenshots in onboarding deck',     project: 'Work',     color: TOKENS.blue,  duration: null,   source: 'asana',  due: null },
  { id: 't22', title: 'Follow up on customer interview transcripts',project: 'Work',     color: TOKENS.blue,  duration: null,   source: 'asana',  due: null },
  { id: 't23', title: 'Pick a CRM (again)',                         project: 'Work',     color: TOKENS.blue,  duration: null,   source: 'asana',  due: null },
  { id: 't24', title: 'Update team page',                           project: 'Work',     color: TOKENS.blue,  duration: '15m',  source: 'asana',  due: null },
  { id: 't25', title: 'Audit linear → asana migration backlog',     project: 'Work',     color: TOKENS.blue,  duration: null,   source: 'asana',  due: null },
  { id: 't26', title: 'Pick up dry cleaning',                       project: 'Personal', color: TOKENS.amber, duration: null,   source: 'gtasks', due: null },
  { id: 't27', title: 'Refill prescription',                        project: 'Personal', color: TOKENS.amber, duration: null,   source: 'gtasks', due: null },
  { id: 't28', title: 'Find a plumber',                             project: 'Personal', color: TOKENS.amber, duration: null,   source: 'gtasks', due: null },
  { id: 't29', title: 'Rebook Lucien dinner (3rd try)',             project: 'Social',   color: TOKENS.rose,  duration: null,   source: 'gtasks', due: null },
  { id: 't30', title: 'Buy gift for Mira',                          project: 'Social',   color: TOKENS.rose,  duration: '30m',  source: 'gtasks', due: null },
  { id: 't31', title: 'Mom - call back',                            project: 'Social',   color: TOKENS.rose,  duration: null,   source: 'gtasks', due: null },
  { id: 't32', title: 'Look into apartment renewal',                project: 'Personal', color: TOKENS.amber, duration: null,   source: 'gtasks', due: null },
  { id: 't33', title: '?',                                          project: 'Personal', color: TOKENS.amber, duration: null,   source: 'gtasks', due: null },
  { id: 't34', title: 'Costco run',                                 project: 'Personal', color: TOKENS.amber, duration: null,   source: 'gtasks', due: null },
  { id: 't35', title: 'Donate old laptop',                          project: 'Personal', color: TOKENS.amber, duration: null,   source: 'gtasks', due: null },
  // Next-week + later items - show up in Prioritize but don't make this week's calendar
  { id: 't36', title: 'Performance review prep · Sarah',            project: 'Work',     color: TOKENS.blue,  duration: '45m',  source: 'asana',  due: 'next week' },
  { id: 't37', title: 'Renew passport (expires Aug)',               project: 'Personal', color: TOKENS.amber, duration: '1h',   source: 'gtasks', due: 'next week' },
  { id: 't38', title: 'Write Q3 retro doc',                         project: 'Work',     color: TOKENS.blue,  duration: '1h',   source: 'asana',  due: 'next week' },
  { id: 't39', title: 'Read Power Broker (still)',                  project: 'Personal', color: TOKENS.amber, duration: null,   source: 'gtasks', due: null },
];

const SOURCE_META = {
  gmail:  { icon: 'mail',   color: 'oklch(0.62 0.14 20)',  label: 'Gmail' },
  asana:  { icon: 'asana',  color: 'oklch(0.62 0.16 0)',   label: 'Asana' },
  gtasks: { icon: 'gtasks', color: 'oklch(0.58 0.14 250)', label: 'Tasks' },
  manual: { icon: 'plus',   color: 'oklch(0.50 0.01 255)', label: 'Manual' },
};
const SourceBadge = ({ source }) => {
  const m = SOURCE_META[source]; if (!m) return null;
  return (
    <div title={m.label} style={{
      width: 22, height: 22, borderRadius: 6, flexShrink: 0,
      background: `oklch(from ${m.color} 0.96 calc(c * 0.25) h)`, color: m.color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <Icon name={m.icon} size={13} stroke={2}/>
    </div>
  );
};

const TaskRow = ({ task, selected, onToggleSelect }) => (
  <div
    style={{
      display: 'grid', gridTemplateColumns: '22px 22px 1fr auto auto auto',
      alignItems: 'center', gap: 14, padding: '14px 24px',
      borderBottom: `1px solid ${TOKENS.line}`, cursor: 'pointer',
      transition: 'background .12s',
      background: selected ? `oklch(from ${TOKENS.blue} 0.97 calc(c * 0.2) h)` : 'transparent',
    }}
    onMouseEnter={e => { if (!selected) e.currentTarget.style.background = TOKENS.bgSunken; }}
    onMouseLeave={e => { if (!selected) e.currentTarget.style.background = 'transparent'; }}
    onClick={() => onToggleSelect(task.id)}
  >
    <div onClick={(e) => { e.stopPropagation(); onToggleSelect(task.id); }} style={{
      width: 18, height: 18, borderRadius: 5, flexShrink: 0,
      border: `1.5px solid ${selected ? TOKENS.blue : TOKENS.inkFaint}`,
      background: selected ? TOKENS.blue : 'transparent',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      transition: 'all .15s',
    }}>
      {selected && <Icon name="check" size={11} stroke={2.6} style={{color: '#fff'}}/>}
    </div>
    <SourceBadge source={task.source}/>
    <div style={{minWidth: 0}}>
      <div style={{fontSize: 14, color: TOKENS.ink, fontWeight: 500, lineHeight: 1.3, letterSpacing: -0.1}}>
        {task.title}
      </div>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, marginTop: 4}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: TOKENS.inkMuted}}>
          <div style={{width: 6, height: 6, borderRadius: 3, background: task.color}}/>
          {task.project}
        </div>
        <div style={{width: 1, height: 10, background: TOKENS.line}}/>
        <div style={{fontSize: 11.5, color: TOKENS.inkMuted}}>
          from {SOURCE_META[task.source]?.label || task.source}
        </div>
      </div>
    </div>
    <div style={{
      fontSize: 11.5, display: 'flex', alignItems: 'center', gap: 4,
      color: task.duration ? TOKENS.inkMuted : TOKENS.inkFaint,
      width: 60,
    }}>
      <Icon name="clock" size={12}/> {task.duration || '-'}
    </div>
    <div style={{
      fontSize: 11.5, color: task.due ? TOKENS.inkSoft : TOKENS.inkFaint,
      width: 70, textAlign: 'right',
    }}>
      {task.due || '-'}
    </div>
    <Icon name="dots" size={16} style={{color: TOKENS.inkFaint}}/>
  </div>
);

// Filter chip - single pill in a horizontal group. Stateless.
const FilterChip = ({ active, onClick, children, count }) => (
  <button
    onClick={onClick}
    style={{
      border: `1px solid ${active ? TOKENS.ink : TOKENS.line}`,
      background: active ? TOKENS.ink : '#fff',
      color: active ? '#fff' : TOKENS.inkSoft,
      padding: '5px 12px', borderRadius: 999,
      fontSize: 12, fontFamily: 'inherit', fontWeight: 500,
      cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
      transition: 'all .15s', whiteSpace: 'nowrap',
    }}
    onMouseEnter={e => { if (!active) e.currentTarget.style.borderColor = TOKENS.lineStrong; }}
    onMouseLeave={e => { if (!active) e.currentTarget.style.borderColor = TOKENS.line; }}
  >
    {children}
    {count != null && (
      <span style={{
        fontSize: 10.5, fontWeight: 600,
        color: active ? 'rgba(255,255,255,.7)' : TOKENS.inkMuted,
      }}>{count}</span>
    )}
  </button>
);

const FilterGroup = ({ label, children }) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: 6}}>
    <span style={{
      fontSize: 10.5, color: TOKENS.inkMuted, fontWeight: 600,
      letterSpacing: 0.5, textTransform: 'uppercase', marginRight: 2,
    }}>{label}</span>
    {children}
  </div>
);

// Import lists per source - what the user picks from before importing.
const IMPORT_LISTS = {
  gmail: {
    title: 'Gmail',
    subtitle: 'Pull starred & follow-up threads as tasks. Pick which labels.',
    accent: 'oklch(0.62 0.14 20)',
    icon: 'mail',
    lists: [
      { id: 'g1', name: 'Starred',         meta: '14 threads', kind: 'work' },
      { id: 'g2', name: 'Follow up',       meta: '9 threads',  kind: 'work' },
      { id: 'g3', name: 'Awaiting reply',  meta: '6 threads',  kind: 'work' },
      { id: 'g4', name: 'Receipts & bills', meta: '23 threads', kind: 'personal' },
      { id: 'g5', name: 'Travel',          meta: '4 threads',  kind: 'personal' },
    ],
  },
  asana: {
    title: 'Asana',
    subtitle: 'Work projects and their tasks. Pick which projects to sync.',
    accent: 'oklch(0.62 0.16 0)',
    icon: 'asana',
    lists: [
      { id: 'a1', name: 'Q3 planning',         meta: '12 tasks · 3 due this week', kind: 'work' },
      { id: 'a2', name: 'Acme contract',       meta: '7 tasks · 2 due this week',  kind: 'work' },
      { id: 'a3', name: 'Hiring loop',         meta: '5 tasks',                    kind: 'work' },
      { id: 'a4', name: 'Eng platform',        meta: '34 tasks',                   kind: 'work' },
      { id: 'a5', name: 'Continuous improvements', meta: '17 tasks',               kind: 'work' },
    ],
  },
  gtasks: {
    title: 'Google Tasks',
    subtitle: 'Personal lists from Tasks. Skip lists you don\u2019t want scheduled.',
    accent: 'oklch(0.58 0.14 250)',
    icon: 'gtasks',
    lists: [
      { id: 't1', name: 'Errands',         meta: '6 tasks',  kind: 'personal' },
      { id: 't2', name: 'Home & admin',    meta: '11 tasks', kind: 'personal' },
      { id: 't3', name: 'Health',          meta: '4 tasks',  kind: 'personal' },
      { id: 't4', name: 'Friends & social',    meta: '8 tasks',  kind: 'social' },
      { id: 't5', name: 'Family',              meta: '5 tasks',  kind: 'social' },
    ],
  },
};

// Source connector card on the empty/import bar
const ConnectorCard = ({ source, connected, onConnect }) => {
  const cfg = IMPORT_LISTS[source];
  return (
    <button onClick={() => onConnect(source)} style={{
      width: '100%', background: '#fff', border: `1px solid ${TOKENS.line}`,
      borderRadius: 14, padding: '16px 18px', textAlign: 'left',
      display: 'flex', alignItems: 'center', gap: 14, cursor: 'pointer',
      fontFamily: 'inherit', transition: 'border-color .15s, transform .15s',
    }}
    onMouseEnter={e => e.currentTarget.style.borderColor = TOKENS.lineStrong}
    onMouseLeave={e => e.currentTarget.style.borderColor = TOKENS.line}
    >
      <div style={{
        width: 38, height: 38, borderRadius: 10,
        background: `oklch(from ${cfg.accent} 0.96 calc(c * 0.25) h)`,
        color: cfg.accent,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon name={cfg.icon} size={18} stroke={2}/>
      </div>
      <div style={{flex: 1, minWidth: 0}}>
        <div style={{fontSize: 13.5, fontWeight: 600, color: TOKENS.ink, letterSpacing: -0.1}}>
          {cfg.title}
        </div>
        <div style={{fontSize: 11.5, color: TOKENS.inkMuted, marginTop: 2}}>
          {connected ? 'Connected · choose lists' : 'Not connected'}
        </div>
      </div>
      <div style={{
        fontSize: 12, color: connected ? TOKENS.green : TOKENS.blue, fontWeight: 500,
        display: 'flex', alignItems: 'center', gap: 4,
      }}>
        {connected ? <><Icon name="check" size={13} stroke={2.4}/> Manage</> : <>Connect <Icon name="chevRt" size={13} stroke={2}/></>}
      </div>
    </button>
  );
};

// Modal-style import sheet
const ImportSheet = ({ source, onClose, onImport, picked, setPicked }) => {
  if (!source) return null;
  const cfg = IMPORT_LISTS[source];
  const toggle = (id) => setPicked(p => ({...p, [id]: !p[id]}));
  const allOn = cfg.lists.every(l => picked[l.id]);
  const toggleAll = () => {
    const next = {...picked};
    cfg.lists.forEach(l => { next[l.id] = !allOn; });
    setPicked(next);
  };
  const pickedCount = cfg.lists.filter(l => picked[l.id]).length;

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, background: 'rgba(20, 20, 25, 0.32)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      zIndex: 50, animation: 'fadeIn .2s ease',
    }}>
      <div onClick={e => e.stopPropagation()} style={{
        width: 520, maxWidth: '92vw', maxHeight: '88vh', background: '#fff',
        borderRadius: 18, boxShadow: '0 20px 60px rgba(0,0,0,.18)',
        display: 'flex', flexDirection: 'column', overflow: 'hidden',
        animation: 'sheetIn .25s cubic-bezier(.2,.7,.3,1)',
      }}>
        <style>{`
          @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
          @keyframes sheetIn { from { opacity: 0; transform: translateY(8px) scale(.99) } to { opacity: 1; transform: none } }
        `}</style>
        <div style={{
          padding: '22px 24px 16px', borderBottom: `1px solid ${TOKENS.line}`,
          display: 'flex', alignItems: 'center', gap: 14,
        }}>
          <div style={{
            width: 40, height: 40, borderRadius: 11,
            background: `oklch(from ${cfg.accent} 0.96 calc(c * 0.25) h)`, color: cfg.accent,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name={cfg.icon} size={19} stroke={2}/>
          </div>
          <div style={{flex: 1}}>
            <div style={{fontSize: 16, fontWeight: 600, letterSpacing: -0.2}}>Import from {cfg.title}</div>
            <div style={{fontSize: 12, color: TOKENS.inkMuted, marginTop: 2}}>{cfg.subtitle}</div>
          </div>
          <button onClick={onClose} style={{
            border: 'none', background: 'transparent', cursor: 'pointer',
            color: TOKENS.inkMuted, padding: 6, borderRadius: 8,
          }}><Icon name="x" size={16}/></button>
        </div>
        <div style={{
          padding: '8px 16px', display: 'flex', alignItems: 'center',
          fontSize: 12, color: TOKENS.inkMuted, borderBottom: `1px solid ${TOKENS.line}`,
        }}>
          <button onClick={toggleAll} style={{
            border: 'none', background: 'transparent', color: TOKENS.blue,
            fontFamily: 'inherit', fontSize: 12, fontWeight: 500, cursor: 'pointer',
            padding: '4px 8px',
          }}>{allOn ? 'Deselect all' : 'Select all'}</button>
          <div style={{flex: 1}}/>
          <span>{pickedCount} of {cfg.lists.length} selected</span>
        </div>
        <div style={{flex: 1, overflow: 'auto', padding: '6px 0'}}>
          {cfg.lists.map(l => {
            const on = !!picked[l.id];
            return (
              <button key={l.id} onClick={() => toggle(l.id)} style={{
                width: '100%', display: 'flex', alignItems: 'center', gap: 14,
                padding: '12px 24px', border: 'none', background: 'transparent',
                fontFamily: 'inherit', cursor: 'pointer', textAlign: 'left',
              }}
              onMouseEnter={e => e.currentTarget.style.background = TOKENS.bgSunken}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{
                  width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                  border: `1.5px solid ${on ? cfg.accent : TOKENS.inkFaint}`,
                  background: on ? cfg.accent : 'transparent',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'all .15s',
                }}>
                  {on && <Icon name="check" size={11} stroke={2.6} style={{color: '#fff'}}/>}
                </div>
                <div style={{flex: 1, minWidth: 0}}>
                  <div style={{fontSize: 13.5, fontWeight: 500, color: TOKENS.ink}}>{l.name}</div>
                  <div style={{fontSize: 11.5, color: TOKENS.inkMuted, marginTop: 2}}>{l.meta}</div>
                </div>
                <div style={{
                  fontSize: 10.5, color: TOKENS.inkMuted, fontWeight: 500,
                  textTransform: 'uppercase', letterSpacing: 0.6,
                  background: TOKENS.bgSunken, padding: '3px 8px', borderRadius: 10,
                }}>{l.kind}</div>
              </button>
            );
          })}
        </div>
        <div style={{
          padding: '14px 20px', borderTop: `1px solid ${TOKENS.line}`,
          display: 'flex', gap: 10, alignItems: 'center', background: TOKENS.bg,
        }}>
          <div style={{flex: 1, fontSize: 12, color: TOKENS.inkMuted}}>
            Tasks sync continuously - disconnect anytime.
          </div>
          <button onClick={onClose} style={{
            border: `1px solid ${TOKENS.line}`, background: '#fff',
            padding: '8px 14px', borderRadius: 20, fontSize: 12.5, fontWeight: 500,
            color: TOKENS.inkSoft, fontFamily: 'inherit', cursor: 'pointer',
          }}>Cancel</button>
          <button
            onClick={() => onImport(source, Object.entries(picked).filter(([,v])=>v).map(([k])=>k))}
            disabled={pickedCount === 0}
            style={{
              border: 'none', background: pickedCount ? TOKENS.ink : TOKENS.inkFaint,
              padding: '8px 16px', borderRadius: 20, fontSize: 12.5, fontWeight: 600,
              color: '#fff', fontFamily: 'inherit',
              cursor: pickedCount ? 'pointer' : 'not-allowed',
            }}>Import {pickedCount || ''}</button>
        </div>
      </div>
    </div>
  );
};

// Section inside the filter dropdown menu - radio-style options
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

// ─────────────────────────────────────────────────────────────────
// NewTaskModal - required fields: name, description, estimated time,
// priority, category. Local-only (lives on this screen, doesn't flow
// into Prioritize/Calendar to keep the data model simple).
// ─────────────────────────────────────────────────────────────────
// Priority weights mirror the Prioritize screen (1..4) — same Google-color
// exclamation marks render as the priority signal here.
const PRIORITY_OPTS = [
  { id: 'low',    label: 'Low',    weight: 1 },
  { id: 'medium', label: 'Medium', weight: 2 },
  { id: 'high',   label: 'High',   weight: 3 },
  { id: 'urgent', label: 'Urgent', weight: 4 },
];
const PRIORITY_MARK_COLORS = [GOOGLE_BLUE, GOOGLE_RED, GOOGLE_YELLOW, GOOGLE_GREEN];
const PriorityBangs = ({ weight, size = 13 }) => {
  const w = Math.max(1, Math.min(4, weight));
  return (
    <span style={{display: 'inline-flex', alignItems: 'baseline', gap: 1}}>
      {Array.from({length: w}).map((_, i) => (
        <span key={i} style={{
          fontFamily: "'Space Grotesk', 'Inter', sans-serif",
          fontWeight: 700, fontSize: size, lineHeight: 1,
          color: PRIORITY_MARK_COLORS[i],
          letterSpacing: '-0.05em',
        }}>!</span>
      ))}
    </span>
  );
};
const CATEGORY_OPTS = [
  { id: 'Work',     label: 'Work',     color: TOKENS.blue  },
  { id: 'Personal', label: 'Personal', color: TOKENS.amber },
  { id: 'Social',   label: 'Social',   color: TOKENS.rose  },
];

const NewTaskModal = ({ open, onClose, onCreate }) => {
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [estValue, setEstValue] = React.useState('');
  const [estUnit, setEstUnit] = React.useState('m'); // 'm' | 'h'
  const [priority, setPriority] = React.useState(null);
  const [category, setCategory] = React.useState(null);
  const [touched, setTouched] = React.useState(false);
  const nameRef = React.useRef(null);

  React.useEffect(() => {
    if (open) {
      setName(''); setDescription(''); setEstValue(''); setEstUnit('m');
      setPriority(null); setCategory(null); setTouched(false);
      setTimeout(() => nameRef.current?.focus(), 50);
    }
  }, [open]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const estNum = parseFloat(estValue);
  const errors = {
    name: !name.trim(),
    description: !description.trim(),
    estimate: !(estNum > 0),
    priority: !priority,
    category: !category,
  };
  const valid = !Object.values(errors).some(Boolean);

  const submit = (e) => {
    e.preventDefault();
    if (!valid) { setTouched(true); return; }
    const cat = CATEGORY_OPTS.find(c => c.id === category);
    onCreate({
      id: 'manual-' + Date.now(),
      title: name.trim(),
      description: description.trim(),
      project: cat.id,
      color: cat.color,
      duration: `${estNum}${estUnit}`,
      priority,
      source: 'manual',
      due: null,
    });
    onClose();
  };

  const showErr = (k) => touched && errors[k];

  const labelStyle = {
    fontSize: 11, fontWeight: 600, color: TOKENS.inkSoft,
    letterSpacing: 0.4, textTransform: 'uppercase', marginBottom: 8, display: 'block',
  };
  const inputStyle = (err) => ({
    width: '100%', border: `1px solid ${err ? 'oklch(0.62 0.16 25)' : TOKENS.line}`,
    borderRadius: 10, padding: '10px 12px', fontSize: 13.5, fontFamily: 'inherit',
    color: TOKENS.ink, background: '#fff', outline: 'none',
    transition: 'border-color .12s, box-shadow .12s',
  });
  const errMsg = (msg) => (
    <div style={{fontSize: 11.5, color: 'oklch(0.55 0.16 25)', marginTop: 6}}>{msg}</div>
  );

  return (
    <div
      onMouseDown={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(20,22,28,.45)',
        zIndex: 80, display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        padding: '8vh 24px 24px', animation: 'fadeUp .15s ease',
      }}
    >
      <form
        onMouseDown={e => e.stopPropagation()}
        onSubmit={submit}
        style={{
          width: '100%', maxWidth: 560, background: '#fff',
          borderRadius: 16, boxShadow: '0 24px 80px rgba(0,0,0,.28)',
          overflow: 'hidden', animation: 'fadeUp .22s ease',
        }}
      >
        {/* header */}
        <div style={{
          padding: '20px 24px 16px', borderBottom: `1px solid ${TOKENS.line}`,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        }}>
          <div>
            <div style={{fontSize: 16, fontWeight: 600, color: TOKENS.ink}}>New task</div>
            <div style={{fontSize: 12, color: TOKENS.inkMuted, marginTop: 2}}>
              All fields required.
            </div>
          </div>
          <button type="button" onClick={onClose} style={{
            border: 'none', background: 'transparent', cursor: 'pointer',
            color: TOKENS.inkMuted, padding: 6, display: 'flex', borderRadius: 8,
          }}><Icon name="x" size={16}/></button>
        </div>

        {/* body */}
        <div style={{padding: '20px 24px', maxHeight: '70vh', overflowY: 'auto'}}>
          {/* Name */}
          <div style={{marginBottom: 18}}>
            <label style={labelStyle}>Name</label>
            <input
              ref={nameRef}
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="What needs to get done?"
              style={inputStyle(showErr('name'))}
            />
            {showErr('name') && errMsg('Give the task a name.')}
          </div>

          {/* Description */}
          <div style={{marginBottom: 18}}>
            <label style={labelStyle}>Short description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="A sentence or two of context"
              rows={2}
              style={{...inputStyle(showErr('description')), resize: 'vertical', minHeight: 56, fontFamily: 'inherit'}}
            />
            {showErr('description') && errMsg('Add a short description.')}
          </div>

          {/* Estimated time + Category - side by side */}
          <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 18}}>
            <div>
              <label style={labelStyle}>Estimated time</label>
              <div style={{
                display: 'flex', alignItems: 'stretch',
                border: `1px solid ${showErr('estimate') ? 'oklch(0.62 0.16 25)' : TOKENS.line}`,
                borderRadius: 10, overflow: 'hidden', background: '#fff',
              }}>
                <input
                  type="number" min="0" step="0.25"
                  value={estValue}
                  onChange={e => setEstValue(e.target.value)}
                  placeholder="30"
                  style={{
                    flex: 1, border: 'none', outline: 'none', padding: '10px 12px',
                    fontSize: 13.5, fontFamily: 'inherit', color: TOKENS.ink, minWidth: 0,
                  }}
                />
                <div style={{display: 'flex', borderLeft: `1px solid ${TOKENS.line}`}}>
                  {['m','h'].map(u => (
                    <button
                      key={u} type="button"
                      onClick={() => setEstUnit(u)}
                      style={{
                        border: 'none', background: estUnit === u ? TOKENS.bgSunken : '#fff',
                        color: estUnit === u ? TOKENS.ink : TOKENS.inkMuted,
                        padding: '0 14px', fontSize: 12.5, fontFamily: 'inherit',
                        fontWeight: estUnit === u ? 600 : 500, cursor: 'pointer',
                      }}
                    >{u === 'm' ? 'min' : 'hr'}</button>
                  ))}
                </div>
              </div>
              {showErr('estimate') && errMsg('Enter a time greater than 0.')}
            </div>

            <div>
              <label style={labelStyle}>Category</label>
              <div style={{display: 'flex', gap: 6}}>
                {CATEGORY_OPTS.map(c => {
                  const active = category === c.id;
                  return (
                    <button
                      key={c.id} type="button"
                      onClick={() => setCategory(c.id)}
                      style={{
                        flex: 1, border: `1px solid ${active ? c.color : TOKENS.line}`,
                        background: active ? `oklch(from ${c.color} 0.97 calc(c * 0.2) h)` : '#fff',
                        color: active ? c.color : TOKENS.inkSoft,
                        padding: '9px 8px', fontSize: 12.5, fontFamily: 'inherit',
                        fontWeight: active ? 600 : 500, cursor: 'pointer',
                        borderRadius: 10, display: 'flex', alignItems: 'center',
                        justifyContent: 'center', gap: 6,
                        transition: 'all .12s',
                      }}
                    >
                      <span style={{
                        width: 8, height: 8, borderRadius: 4, background: c.color,
                      }}/>
                      {c.label}
                    </button>
                  );
                })}
              </div>
              {showErr('category') && errMsg('Pick a category.')}
            </div>
          </div>

          {/* Priority */}
          <div style={{marginBottom: 8}}>
            <label style={labelStyle}>Priority</label>
            <div style={{display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6}}>
              {PRIORITY_OPTS.map(p => {
                const active = priority === p.id;
                return (
                  <button
                    key={p.id} type="button"
                    onClick={() => setPriority(p.id)}
                    style={{
                      border: `1px solid ${active ? TOKENS.ink : TOKENS.line}`,
                      background: active ? TOKENS.ink : '#fff',
                      color: active ? '#fff' : TOKENS.inkSoft,
                      padding: '10px 8px', fontSize: 12.5, fontFamily: 'inherit',
                      fontWeight: active ? 600 : 500, cursor: 'pointer',
                      borderRadius: 10, display: 'flex', alignItems: 'center',
                      justifyContent: 'center', gap: 8,
                      transition: 'all .12s',
                    }}
                  >
                    <span>{p.label}</span>
                    <PriorityBangs weight={p.weight} size={13}/>
                  </button>
                );
              })}
            </div>
            {showErr('priority') && errMsg('Choose a priority.')}
          </div>
        </div>

        {/* footer */}
        <div style={{
          padding: '14px 20px', borderTop: `1px solid ${TOKENS.line}`,
          background: TOKENS.bgSunken,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
        }}>
          <div style={{fontSize: 11.5, color: TOKENS.inkMuted}}>
            <kbd style={{
              fontSize: 10.5, padding: '2px 5px', borderRadius: 4,
              background: '#fff', border: `1px solid ${TOKENS.line}`,
            }}>Esc</kbd> to cancel
          </div>
          <div style={{display: 'flex', gap: 8}}>
            <button type="button" onClick={onClose} style={{
              border: `1px solid ${TOKENS.line}`, background: '#fff', color: TOKENS.ink,
              padding: '9px 16px', borderRadius: 999, fontSize: 13, fontWeight: 500,
              fontFamily: 'inherit', cursor: 'pointer',
            }}>Cancel</button>
            <button type="submit" style={{
              border: 'none',
              background: valid ? TOKENS.ink : 'oklch(0.78 0.005 255)',
              color: '#fff', padding: '9px 18px', borderRadius: 999,
              fontSize: 13, fontWeight: 600, fontFamily: 'inherit',
              cursor: valid ? 'pointer' : 'not-allowed',
              transition: 'background .12s',
            }}>Create task</button>
          </div>
        </div>
      </form>
    </div>
  );
};

const TasksScreen = ({ tasks, setTasks }) => {
  const [importOpen, setImportOpen] = React.useState(null);
  const [newTaskOpen, setNewTaskOpen] = React.useState(false);
  const [picked, setPicked] = React.useState({
    g1: true, g2: true,
    a1: true, a2: true,
    t1: true, t2: true, t3: true, t4: true,
  });
  const [connected, setConnected] = React.useState({
    gmail: true, asana: true, gtasks: true,
  });
  const [syncing, setSyncing] = React.useState(null);
  const [hasSynced, setHasSynced] = React.useState(() => {
    try { return localStorage.getItem('horizon-has-synced') === '1'; } catch { return false; }
  });
  const [selected, setSelected] = React.useState({});
  const [query, setQuery] = React.useState('');
  const [sourceFilter, setSourceFilter] = React.useState('all'); // all | gmail | asana | gtasks
  const [typeFilter, setTypeFilter] = React.useState('all');     // all | Work | Personal | Social
  const [dueFilter, setDueFilter] = React.useState('all');       // all | today | thisWeek | nextWeek | none
  const [durationFilter, setDurationFilter] = React.useState('all'); // all | quick | medium | long | none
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

  // Duration bucket helper
  const durationBucket = (d) => {
    if (!d) return 'none';
    const m = d.match(/([\d.]+)\s*(h|m)/);
    if (!m) return 'none';
    const v = parseFloat(m[1]);
    const mins = m[2] === 'h' ? v * 60 : v;
    if (mins <= 20) return 'quick';
    if (mins <= 60) return 'medium';
    return 'long';
  };
  const dueBucket = (d) => {
    if (!d) return 'none';
    const lower = d.toLowerCase();
    if (lower === 'today') return 'today';
    if (lower === 'next week') return 'nextWeek';
    return 'thisWeek';
  };

  const selectedIds = Object.keys(selected).filter(k => selected[k]);
  const selectedCount = selectedIds.length;

  // Source counts (for chip badges) - based on full task list, not the filtered subset
  const sourceCounts = React.useMemo(() => {
    const c = { all: tasks.length, gmail: 0, asana: 0, gtasks: 0 };
    tasks.forEach(t => { c[t.source] = (c[t.source] || 0) + 1; });
    return c;
  }, [tasks]);
  const typeCounts = React.useMemo(() => {
    const c = { all: tasks.length, Work: 0, Personal: 0, Social: 0 };
    tasks.forEach(t => { c[t.project] = (c[t.project] || 0) + 1; });
    return c;
  }, [tasks]);

  // Filter pipeline
  const visible = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter(t => {
      if (sourceFilter !== 'all' && t.source !== sourceFilter) return false;
      if (typeFilter !== 'all'   && t.project !== typeFilter)   return false;
      if (dueFilter !== 'all'    && dueBucket(t.due) !== dueFilter) return false;
      if (durationFilter !== 'all' && durationBucket(t.duration) !== durationFilter) return false;
      if (q && !t.title.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [tasks, query, sourceFilter, typeFilter, dueFilter, durationFilter]);

  const toggleSelect = (id) => setSelected(s => ({...s, [id]: !s[id]}));
  const clearSelection = () => setSelected({});
  const allVisibleSelected = visible.length > 0 && visible.every(t => selected[t.id]);
  const toggleAllVisible = () => {
    if (allVisibleSelected) {
      const next = {...selected};
      visible.forEach(t => { delete next[t.id]; });
      setSelected(next);
    } else {
      const next = {...selected};
      visible.forEach(t => { next[t.id] = true; });
      setSelected(next);
    }
  };
  const deleteSelected = () => {
    setTasks(ts => ts.filter(t => !selected[t.id]));
    setSelected({});
  };

  const anyConnected = connected.gmail || connected.asana || connected.gtasks;
  const activeFilterCount =
    (sourceFilter !== 'all' ? 1 : 0) +
    (typeFilter !== 'all' ? 1 : 0) +
    (dueFilter !== 'all' ? 1 : 0) +
    (durationFilter !== 'all' ? 1 : 0);
  const anyFilterActive = query.trim() || activeFilterCount > 0;
  const clearFilters = () => {
    setQuery('');
    setSourceFilter('all');
    setTypeFilter('all');
    setDueFilter('all');
    setDurationFilter('all');
  };

  const runSync = () => {
    if (!anyConnected || syncing) return;
    setSyncing('pulling');
    setTimeout(() => {
      setSyncing('importing');
      setTimeout(() => {
        const incoming = SEED_TASKS.filter(t => connected[t.source]);
        setTasks(incoming);
        setHasSynced(true);
        try { localStorage.setItem('horizon-has-synced', '1'); } catch {}
        setSyncing(null);
      }, 700);
    }, 900);
  };

  const handleImport = (source, ids) => {
    setConnected(c => ({...c, [source]: true}));
    setImportOpen(null);
  };

  return (
    <Page
      title="Tasks"
    >
      <style>{`
        @keyframes spin { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }
        @keyframes taskIn { from { opacity: 0; transform: translateY(4px) } to { opacity: 1; transform: none } }
      `}</style>
      {/* Connectors strip */}
      <div style={{padding: '20px 48px 8px'}}>
        <div style={{
          fontSize: 10.5, color: TOKENS.inkMuted, fontWeight: 600,
          letterSpacing: 0.6, textTransform: 'uppercase', marginBottom: 10,
        }}>Sources</div>
        <div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12}}>
          <ConnectorCard source="gmail"  connected={connected.gmail}  onConnect={setImportOpen}/>
          <ConnectorCard source="asana"  connected={connected.asana}  onConnect={setImportOpen}/>
          <ConnectorCard source="gtasks" connected={connected.gtasks} onConnect={setImportOpen}/>
        </div>
      </div>

      {/* List body */}
      <div style={{padding: '24px 0 96px'}}>
        {tasks.length === 0 && !syncing ? (
          <div style={{
            margin: '12px 48px', padding: '56px 32px',
            background: '#fff', border: `1px dashed ${TOKENS.lineStrong}`,
            borderRadius: 16, textAlign: 'center',
          }}>
            {anyConnected && (
              <button onClick={runSync} style={{
                border: 'none', background: TOKENS.ink, color: '#fff',
                padding: '10px 20px', borderRadius: 22, fontSize: 13, fontWeight: 600,
                fontFamily: 'inherit', cursor: 'pointer',
                display: 'inline-flex', alignItems: 'center', gap: 8,
              }}>
                <Icon name="refresh" size={14} stroke={2.2}/> Sync now
              </button>
            )}
          </div>
        ) : syncing ? (
          <div style={{margin: '12px 48px'}}>
            <div style={{
              padding: '14px 18px', background: '#fff',
              border: `1px solid ${TOKENS.line}`, borderRadius: 12,
              display: 'flex', alignItems: 'center', gap: 14,
            }}>
              <Icon name="refresh" size={16} stroke={2}
                style={{color: TOKENS.blue, animation: 'spin 1s linear infinite', flexShrink: 0}}/>
              <div style={{flex: 1}}>
                <div style={{fontSize: 13, fontWeight: 500, color: TOKENS.ink}}>
                  {syncing === 'pulling' ? 'Pulling tasks from your sources…' : 'Importing…'}
                </div>
                <div style={{display: 'flex', gap: 14, marginTop: 6}}>
                  {Object.keys(connected).filter(s => connected[s]).map(s => (
                    <div key={s} style={{display: 'flex', alignItems: 'center', gap: 5, fontSize: 11.5, color: TOKENS.inkMuted}}>
                      <SourceBadge source={s}/>
                      {SOURCE_META[s].label}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{marginTop: 16}}>
              {[0,1,2,3,4].map(i => (
                <div key={i} style={{
                  display: 'flex', alignItems: 'center', gap: 14,
                  padding: '14px 0', borderBottom: `1px solid ${TOKENS.line}`,
                  opacity: 1 - i * 0.15,
                }}>
                  <div style={{width: 22, height: 22, borderRadius: 6, background: TOKENS.bgSunken}}/>
                  <div style={{flex: 1}}>
                    <div style={{height: 12, width: `${65 - i*8}%`, background: TOKENS.bgSunken, borderRadius: 4}}/>
                    <div style={{height: 9, width: `${30 - i*3}%`, background: TOKENS.bgSunken, borderRadius: 4, marginTop: 7, opacity: 0.6}}/>
                  </div>
                  <div style={{width: 40, height: 10, background: TOKENS.bgSunken, borderRadius: 4}}/>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <>
            {/* Toolbar: search (left) + count + filter dropdown */}
            <div style={{padding: '0 24px 14px'}}>
              <div style={{
                display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap',
                paddingBottom: 14, borderBottom: `1px solid ${TOKENS.line}`,
              }}>
                {/* New task - left of search */}
                <button onClick={() => setNewTaskOpen(true)} style={{
                  border: 'none', background: TOKENS.ink, color: '#fff',
                  padding: '8px 14px', borderRadius: 999, fontSize: 12.5, fontWeight: 600,
                  fontFamily: 'inherit', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: 6,
                }}><Icon name="plus" size={13} stroke={2.2}/> New task</button>
                {/* Search - directly above task list */}
                <div style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  border: `1px solid ${TOKENS.line}`, background: '#fff',
                  borderRadius: 999, padding: '6px 12px', width: 280,
                }}>
                  <Icon name="search" size={14} style={{color: TOKENS.inkMuted, flexShrink: 0}}/>
                  <input
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search tasks"
                    style={{
                      border: 'none', outline: 'none', background: 'transparent',
                      fontFamily: 'inherit', fontSize: 13, color: TOKENS.ink,
                      flex: 1, padding: 0, minWidth: 0,
                    }}
                  />
                  {query && (
                    <button onClick={() => setQuery('')} style={{
                      border: 'none', background: 'transparent', cursor: 'pointer',
                      color: TOKENS.inkMuted, padding: 0, display: 'flex',
                    }}><Icon name="x" size={13}/></button>
                  )}
                </div>
                <div style={{display: 'flex', alignItems: 'center', gap: 10}}>
                  <div style={{
                    width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                    border: `1.5px solid ${allVisibleSelected ? TOKENS.blue : TOKENS.inkFaint}`,
                    background: allVisibleSelected ? TOKENS.blue : 'transparent',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    cursor: 'pointer',
                  }} onClick={toggleAllVisible}>
                    {allVisibleSelected && <Icon name="check" size={11} stroke={2.6} style={{color: '#fff'}}/>}
                  </div>
                  <div style={{fontSize: 13, fontWeight: 600, color: TOKENS.ink, letterSpacing: -0.1}}>
                    {visible.length === tasks.length
                      ? `${tasks.length} tasks`
                      : `${visible.length} of ${tasks.length}`}
                  </div>
                  <div style={{fontSize: 12, color: TOKENS.inkMuted}}>
                    sorted by import order
                  </div>
                </div>
                <div style={{flex: 1}}/>
                {/* Filter dropdown */}
                <div ref={filterMenuRef} style={{position: 'relative'}}>
                  <button
                    onClick={() => setFiltersOpen(o => !o)}
                    style={{
                      border: `1px solid ${activeFilterCount > 0 ? TOKENS.ink : TOKENS.line}`,
                      background: activeFilterCount > 0 ? TOKENS.ink : '#fff',
                      color: activeFilterCount > 0 ? '#fff' : TOKENS.inkSoft,
                      padding: '6px 12px', borderRadius: 999,
                      fontSize: 12.5, fontFamily: 'inherit', fontWeight: 500,
                      cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: 6,
                      transition: 'all .15s',
                    }}
                  >
                    <Icon name="sliders" size={13} stroke={2}/> Filters
                    {activeFilterCount > 0 && (
                      <span style={{
                        background: 'rgba(255,255,255,.22)', color: '#fff',
                        fontSize: 10.5, fontWeight: 700, padding: '1px 7px',
                        borderRadius: 999, lineHeight: 1.5,
                      }}>{activeFilterCount}</span>
                    )}
                    <Icon name="chevDn" size={12} stroke={2}/>
                  </button>
                  {filtersOpen && (
                    <div style={{
                      position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                      width: 320, background: '#fff', borderRadius: 14,
                      border: `1px solid ${TOKENS.line}`,
                      boxShadow: '0 12px 40px rgba(0,0,0,.12)',
                      zIndex: 40, padding: '6px 0',
                      animation: 'filterIn .15s ease',
                      maxHeight: 'calc(100vh - 200px)', overflow: 'auto',
                    }}>
                      <style>{`@keyframes filterIn { from { opacity: 0; transform: translateY(-4px) } to { opacity: 1; transform: none } }`}</style>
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
                {anyFilterActive && (
                  <button onClick={clearFilters} style={{
                    border: 'none', background: 'transparent', color: TOKENS.blue,
                    fontSize: 12, fontFamily: 'inherit', fontWeight: 500, cursor: 'pointer',
                    padding: '5px 4px',
                  }}>Clear all</button>
                )}
              </div>
            </div>

            {/* Empty filter state */}
            {visible.length === 0 ? (
              <div style={{
                margin: '32px 48px', padding: '44px 32px',
                background: '#fff', border: `1px dashed ${TOKENS.line}`,
                borderRadius: 14, textAlign: 'center', color: TOKENS.inkMuted, fontSize: 13,
              }}>
                No tasks match your filters.
                <button onClick={clearFilters} style={{
                  border: 'none', background: 'transparent', color: TOKENS.blue,
                  fontSize: 13, fontFamily: 'inherit', fontWeight: 500, cursor: 'pointer',
                  marginLeft: 8,
                }}>Clear filters</button>
              </div>
            ) : (
              <>
                {/* Column header strip */}
                <div style={{
                  display: 'grid', gridTemplateColumns: '22px 22px 1fr auto auto auto',
                  alignItems: 'center', gap: 14, padding: '8px 24px',
                  borderBottom: `1px solid ${TOKENS.line}`,
                  fontSize: 10, color: TOKENS.inkMuted, fontWeight: 600,
                  letterSpacing: 0.6, textTransform: 'uppercase',
                }}>
                  <div/>
                  <div/>
                  <div>Task</div>
                  <div style={{width: 60}}>Time</div>
                  <div style={{width: 70, textAlign: 'right'}}>Due</div>
                  <div style={{width: 16}}/>
                </div>
                <div>
                  {visible.map((t, i) => (
                    <div key={t.id} style={{animation: `taskIn .28s ${Math.min(i, 12) * 0.025}s both ease-out`}}>
                      <TaskRow
                        task={t}
                        selected={!!selected[t.id]}
                        onToggleSelect={toggleSelect}
                      />
                    </div>
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>

      {/* Bulk action bar */}
      {selectedCount > 0 && (
        <div style={{
          position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          background: TOKENS.ink, color: '#fff', borderRadius: 999,
          padding: '8px 8px 8px 18px', display: 'flex', alignItems: 'center', gap: 6,
          boxShadow: '0 12px 40px rgba(0,0,0,.25)', zIndex: 30,
          animation: 'fadeUp .2s ease',
          fontSize: 13,
        }}>
          <span style={{fontWeight: 600}}>{selectedCount}</span>
          <span style={{opacity: 0.7, marginRight: 8}}>selected</span>
          {[
            ['cal',     'Schedule'],
            ['clock',   'Snooze'],
            ['folder',  'Move'],
            ['x',       'Delete', deleteSelected],
          ].map(([icon, label, onClick]) => (
            <button key={label} onClick={onClick} style={{
              border: 'none', background: 'rgba(255,255,255,.1)', color: '#fff',
              padding: '7px 12px', borderRadius: 999, fontSize: 12.5, fontWeight: 500,
              fontFamily: 'inherit', cursor: 'pointer',
              display: 'flex', alignItems: 'center', gap: 6,
              transition: 'background .15s',
            }}
            onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,.18)'}
            onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,.1)'}
            ><Icon name={icon} size={13} stroke={2}/> {label}</button>
          ))}
          <button onClick={clearSelection} title="Clear" style={{
            border: 'none', background: 'transparent', color: 'rgba(255,255,255,.6)',
            padding: 8, borderRadius: 999, cursor: 'pointer', display: 'flex',
          }}><Icon name="x" size={14}/></button>
        </div>
      )}

      <ImportSheet
        source={importOpen}
        onClose={() => setImportOpen(null)}
        onImport={handleImport}
        picked={picked}
        setPicked={setPicked}
      />

      <NewTaskModal
        open={newTaskOpen}
        onClose={() => setNewTaskOpen(false)}
        onCreate={(t) => setTasks(ts => [t, ...ts])}
      />
    </Page>
  );
};

Object.assign(window, { TasksScreen });
