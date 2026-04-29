// Google Horizon — main app shell
// Orchestrates check-in flow, calendar state, panel tabs, compact vs expanded mode

// Seed calendar with user's existing events (fixed meetings, classes, etc.)
const SEED_EVENTS = [
  {id:'e1', day: 0, start: 10, end: 11, title: 'Stand-up', color: TOKENS.blue},
  {id:'e2', day: 0, start: 14, end: 15.5, title: 'Lunch w/ mentor', color: TOKENS.amber},
  {id:'e3', day: 1, start: 9, end: 10.5, title: 'IEOR E4004 lecture', color: TOKENS.violet},
  {id:'e4', day: 1, start: 13, end: 14, title: '1:1 with Sarah', color: TOKENS.blue},
  {id:'e5', day: 2, start: 14, end: 15.5, title: 'IEOR E4004 lab', color: TOKENS.violet},
  {id:'e6', day: 3, start: 9, end: 10.5, title: 'IEOR E4004 lecture', color: TOKENS.violet},
  {id:'e7', day: 3, start: 13, end: 14, title: 'Client check-in', color: TOKENS.blue},
  {id:'e8', day: 4, start: 15, end: 17, title: 'Hopper pitch review', color: TOKENS.rose},
];

// Side-effects: each check-in answer adds a PENDING calendar block; commit solidifies them.
const SIDE_EFFECTS = {
  goal: (answer) => null,
  duration: (answer) => ({
    id: 'ce-duration', day: 2, start: 10.5, end: 10.5 + (answer || 2),
    title: `Optimization pset`,
    kind: 'ai', pending: true, soft: TOKENS.blueSoft, color: TOKENS.blue, rationale: "Before your 2pm lab. You usually code mornings.",
  }),
  dependency: (answer) => {
    const memoFirst = answer !== 'deck-first';
    return [
      {id:'ce-memo', day: 3, start: 10.5, end: 12, title: memoFirst ? 'Draft client memo' : 'Client pitch deck', kind:'ai', pending:true, soft: TOKENS.amberSoft, color: TOKENS.amber, rationale: "Morning energy block. Memo first — usually blocks the deck."},
      {id:'ce-deck', day: 4, start: 10, end: 12, title: memoFirst ? 'Client pitch deck' : 'Draft client memo', kind:'ai', pending:true, soft: TOKENS.amberSoft, color: TOKENS.amber, rationale: "After memo is sent. Leaves afternoon for review."},
    ];
  },
  stale: (answer) => {
    if (answer === 'schedule') return {id:'ce-social', day: 5, start: 19.5, end: 22, title: 'Dinner · Lucien', kind:'ai', pending:true, soft: TOKENS.roseSoft, color: TOKENS.rose, rationale: "Both are free Saturday. Third try — let's make it happen."};
    return null;
  },
};

const INBOX_ITEMS_INIT = [
  {id: 'i1', source: 'gMail', sourceColor: 'oklch(0.62 0.14 20)', title: "Reply to Maya re: internship essay", meta: 'from Gmail · starred 2h ago', project: 'Internship apps', when: 'this week', confidence: 92},
  {id: 'i2', source: 'slack', sourceColor: 'oklch(0.65 0.12 320)', title: 'Ship the PR-review checklist', meta: 'Slack · #team-eng', project: 'Work', when: 'Thursday', confidence: 87},
  {id: 'i3', source: 'book', sourceColor: TOKENS.violet, title: 'Read Ch. 7 before Friday class', meta: 'extracted from IEOR E4004 notes', project: 'Columbia', when: 'Fri AM', confidence: 95},
  {id: 'i4', source: 'mail', sourceColor: 'oklch(0.6 0.1 200)', title: 'Refactor onboarding queue', meta: 'Gmail · 3d ago', project: 'Continuous improvement', when: null, confidence: 68},
];

function App() {
  const [tab, setTab] = React.useState('checkin');
  const [expanded, setExpanded] = React.useState(false);
  const [events, setEvents] = React.useState(SEED_EVENTS);
  const [activeEventId, setActiveEventId] = React.useState(null);
  const [inboxItems, setInboxItems] = React.useState(INBOX_ITEMS_INIT);
  const [committed, setCommitted] = React.useState(false);
  const [showRationale, setShowRationale] = React.useState(null);

  // Persist view state across reloads
  React.useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('horizon-state') || '{}');
      if (saved.tab) setTab(saved.tab);
      if (typeof saved.expanded === 'boolean') setExpanded(saved.expanded);
    } catch {}
  }, []);
  React.useEffect(() => {
    localStorage.setItem('horizon-state', JSON.stringify({ tab, expanded }));
  }, [tab, expanded]);

  const handleSideEffect = (kind, answer) => {
    const eff = SIDE_EFFECTS[kind] && SIDE_EFFECTS[kind](answer);
    if (!eff) return;
    setEvents(ev => [...ev, ...(Array.isArray(eff) ? eff : [eff])]);
  };

  const handleCommit = (result) => {
    if (result === 'commit' || !result) {
      setTimeout(() => {
        setEvents(ev => ev.map(e => e.pending ? {...e, pending: false} : e));
        setCommitted(true);
      }, 400);
    }
  };

  const handleMoveEvent = (id, day, start) => {
    setEvents(ev => ev.map(e => {
      if (e.id !== id) return e;
      const dur = e.end - e.start;
      return {...e, day, start, end: start + dur};
    }));
  };

  const approveInbox = (id) => {
    const item = inboxItems.find(i => i.id === id);
    if (!item) return;
    const day = item.when === 'Thursday' ? 3 : item.when === 'Fri AM' ? 4 : 2;
    const start = 15.5;
    // Pick project-aligned soft + bold colors from the item's source color tag
    const colorMap = {
      gMail: { soft: TOKENS.roseSoft, bold: TOKENS.rose },
      slack: { soft: 'oklch(0.94 0.04 320)', bold: 'oklch(0.65 0.12 320)' },
      book:  { soft: TOKENS.violetSoft, bold: TOKENS.violet },
      mail:  { soft: 'oklch(0.94 0.04 200)', bold: 'oklch(0.6 0.1 200)' },
    };
    const { soft, bold } = colorMap[item.source] || { soft: TOKENS.greenSoft, bold: TOKENS.green };
    const newEvent = {id: `inbox-${id}`, day, start, end: start + 1, title: item.title, kind: 'ai', soft, color: bold, rationale: `From ${item.source === 'gMail' ? 'Gmail' : item.source === 'slack' ? 'Slack' : 'your notes'}`};
    setEvents(ev => [...ev, newEvent]);
    setInboxItems(items => items.filter(i => i.id !== id));
  };
  const skipInbox = (id) => setInboxItems(items => items.filter(i => i.id !== id));

  const handleEventClick = (e) => {
    if (!e.id) return;
    setActiveEventId(e.id);
    if (e.rationale) setShowRationale({id: e.id, text: e.rationale, title: e.title});
    else setShowRationale(null);
  };

  const panelWidth = expanded ? '50vw' : 400;

  return (
    <div style={{width: '100vw', height: '100vh', display: 'flex', overflow: 'hidden', fontFamily: TOKENS.fontUI}}>
      {/* Calendar (dimmed when expanded) */}
      <div style={{flex: 1, minWidth: 0, opacity: expanded ? 0.35 : 1, transition: 'opacity .3s', pointerEvents: expanded ? 'none' : 'auto'}}>
        <CalChrome>
          <CalSidebar/>
          <WeekGrid events={events} highlightDay={-1} onMoveEvent={handleMoveEvent} onEventClick={handleEventClick} activeEventId={activeEventId}/>
        </CalChrome>
      </div>
      {/* Rationale tooltip */}
      {showRationale && !expanded && (
        <div style={{
          position: 'fixed', bottom: 24, left: 24, maxWidth: 300,
          background: TOKENS.ink, color:'#fff', padding: '10px 14px', borderRadius: 12,
          fontSize: 12, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(0,0,0,.2)',
          animation: 'fadeUp .3s ease', zIndex: 20,
        }}>
          <div style={{display:'flex', alignItems:'center', gap: 6, marginBottom: 4, fontSize: 10, opacity: 0.7, letterSpacing: 0.5}}>
            <Icon name="sparkle" size={10} stroke={2}/> WHY THIS TIME
          </div>
          <div style={{fontWeight: 600, marginBottom: 2}}>{showRationale.title}</div>
          <div style={{opacity: 0.85, fontStyle: 'italic'}}>{showRationale.text}</div>
          <button onClick={() => { setShowRationale(null); setActiveEventId(null); }} style={{position: 'absolute', top: 6, right: 6, border:'none', background:'transparent', color:'rgba(255,255,255,.6)', cursor:'pointer', padding: 4}}>
            <Icon name="x" size={12}/>
          </button>
        </div>
      )}
      {/* Horizon panel */}
      <div style={{
        width: panelWidth, borderLeft: `1px solid ${TOKENS.line}`,
        background: TOKENS.bg, display:'flex', flexDirection:'column', flexShrink: 0,
        transition: 'width .35s cubic-bezier(.2,.7,.3,1)', boxShadow: expanded ? '-20px 0 60px rgba(0,0,0,.15)' : 'none',
      }}>
        <div style={{
          padding: '12px 14px 10px', borderBottom: `1px solid ${TOKENS.line}`,
          display:'flex', alignItems:'center', gap: 10, background:'#fff', flexShrink: 0,
        }}>
          <HorizonLogo size={26}/>
          <div style={{flex: 1, minWidth: 0}}>
            <div style={{fontSize: 14, fontWeight: 600, letterSpacing: -0.2, display:'flex', alignItems:'baseline', gap: 6}}>
              Google Horizon <span style={{fontSize: 10, color: TOKENS.inkMuted, fontWeight: 500, letterSpacing: 0.4, border:`1px solid ${TOKENS.line}`, padding:'1px 5px', borderRadius: 4}}>BETA</span>
            </div>
          </div>
        </div>
        <PanelTabBar tab={tab} setTab={setTab} expanded={expanded} onExpand={() => setExpanded(x => !x)}/>
        <div style={{flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minHeight: 0}}>
          {tab === 'checkin' && <CheckIn expanded={expanded} onCommit={handleCommit} onSideEffect={handleSideEffect}/>}
          {tab === 'today' && <TodayView/>}
          {tab === 'inbox' && <InboxView inboxItems={inboxItems} onApprove={approveInbox} onSkip={skipInbox}/>}
          {tab === 'projects' && <ProjectsView/>}
        </div>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
