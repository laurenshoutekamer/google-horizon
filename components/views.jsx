// Other panel tabs: Today, Inbox, Projects

const PanelTabBar = ({ tab, setTab, expanded, onExpand }) => {
  const tabs = [
    ['checkin', 'chat', 'Chat'],
    ['inbox', 'inbox', 'Inbox'],
    ['projects', 'folder', 'Projects'],
  ];
  return (
    <div style={{
      display:'flex', alignItems:'center', gap: 2, padding: '8px 10px',
      borderBottom: `1px solid ${TOKENS.line}`, flexShrink: 0, background: '#fff',
    }}>
      {tabs.map(([key, icon, label]) => (
        <button key={key} onClick={() => setTab(key)} style={{
          border:'none', background: tab === key ? TOKENS.bgSunken : 'transparent',
          color: tab === key ? TOKENS.ink : TOKENS.inkMuted,
          padding: '6px 10px', borderRadius: 8, fontFamily: 'inherit',
          fontSize: 12, fontWeight: tab === key ? 600 : 500, cursor:'pointer',
          display:'flex', alignItems:'center', gap: 5,
        }}>
          <Icon name={icon} size={14} stroke={tab === key ? 2 : 1.6}/> {label}
        </button>
      ))}
      <div style={{flex:1}}/>
      <button onClick={onExpand} style={{
        border:'none', background: 'transparent', color: TOKENS.inkMuted,
        padding: 6, borderRadius: 8, cursor:'pointer', display:'flex',
      }} title={expanded ? 'Collapse' : 'Expand'}>
        <Icon name={expanded ? 'collapse' : 'expand'} size={16}/>
      </button>
    </div>
  );
};

// Task row used in multiple places
const Task = ({ done, title, meta, soft, pill, pillColor = TOKENS.blue, onClick, dragging }) => (
  <div onClick={onClick} style={{
    display:'flex', alignItems:'flex-start', gap: 10, padding: '8px 10px',
    borderRadius: 8, cursor: 'pointer', opacity: dragging ? 0.5 : 1,
    transition: 'background .12s',
  }} onMouseEnter={e => e.currentTarget.style.background = TOKENS.bgSunken}
     onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
    <div style={{
      width: 16, height: 16, borderRadius: 8, marginTop: 2,
      border: `1.5px solid ${done ? TOKENS.green : TOKENS.inkFaint}`,
      background: done ? TOKENS.green : 'transparent',
      display:'flex', alignItems:'center', justifyContent:'center', flexShrink: 0,
    }}>
      {done && <Icon name="check" size={10} stroke={2.5} style={{color:'#fff'}}/>}
    </div>
    <div style={{flex:1, minWidth: 0}}>
      <div style={{fontSize: 13, color: done ? TOKENS.inkFaint : TOKENS.ink, textDecoration: done ? 'line-through' : 'none', lineHeight: 1.35}}>{title}</div>
      <div style={{display:'flex', alignItems:'center', gap: 8, marginTop: 4, flexWrap:'wrap'}}>
        {pill && <div style={{display:'flex', alignItems:'center', gap: 5, fontSize: 11, color: TOKENS.inkMuted}}>
          <div style={{width:6, height:6, borderRadius:3, background: pillColor}}/>{pill}
        </div>}
        {meta && <div style={{fontSize: 11, color: TOKENS.inkMuted, display:'flex', alignItems:'center', gap: 3}}>
          <Icon name="clock" size={11}/> {meta}
        </div>}
        {soft && <div style={{fontSize: 11, color: TOKENS.amber, background: TOKENS.amberSoft, padding: '2px 7px', borderRadius: 10, fontStyle:'italic'}}>{soft}</div>}
      </div>
    </div>
  </div>
);

const SectionLabel = ({ children, action }) => (
  <div style={{display:'flex', alignItems:'center', padding: '12px 14px 6px'}}>
    <div style={{fontSize: 11, color: TOKENS.inkMuted, fontWeight: 600, letterSpacing: 0.6, textTransform: 'uppercase', flex:1}}>{children}</div>
    {action}
  </div>
);

// Today view
const TodayView = ({ onTaskClick }) => (
  <div style={{flex: 1, overflow: 'auto', padding: '14px 12px'}}>
    <div style={{background: '#fff', borderRadius: TOKENS.radiusLg, padding: 16, border: `1px solid ${TOKENS.line}`, marginBottom: 14}}>
      <div style={{display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6}}>
        <div style={{fontSize: 22, fontWeight: 500, letterSpacing: -0.4}}>Wednesday</div>
        <div style={{fontSize: 13, color: TOKENS.inkMuted}}>May 6</div>
      </div>
      <div style={{fontSize: 13, color: TOKENS.inkSoft, lineHeight: 1.5}}>
        <span style={{color: TOKENS.blue, fontWeight: 500}}>2 focus blocks</span> · <span style={{color: TOKENS.amber, fontWeight: 500}}>1 thing</span> to knock out before your 2pm sync.
      </div>
    </div>
    <SectionLabel>Up next · in 18 min</SectionLabel>
    <div style={{background:'#fff', borderRadius: TOKENS.radiusLg, border: `1px solid ${TOKENS.line}`, overflow:'hidden', marginBottom: 14}}>
      <div style={{padding: '12px 14px', background: TOKENS.blueTint, borderBottom: `1px solid ${TOKENS.line}`}}>
        <div style={{fontSize: 10, color: TOKENS.blue, fontWeight: 600, letterSpacing: 0.6, display:'flex', alignItems:'center', gap: 4}}>
          <Icon name="sparkle" size={10} stroke={2.2}/> FOCUS BLOCK · 2H
        </div>
        <div style={{fontSize: 14, fontWeight: 500, marginTop: 4}}>Q3 board deck</div>
      </div>
      <div style={{padding: '4px 6px'}}>
        <Task title="Outline narrative + key metrics" pill="Work" pillColor={TOKENS.blue} onClick={onTaskClick}/>
        <Task title="Draft slides 3–7" pill="Work" pillColor={TOKENS.blue}/>
      </div>
    </div>
    <SectionLabel>Rest of day</SectionLabel>
    <div style={{background:'#fff', borderRadius: TOKENS.radiusLg, border: `1px solid ${TOKENS.line}`, padding: '6px 4px'}}>
      <Task title="Acme contract sync" meta="2:00 PM" pill="Work" pillColor={TOKENS.blue}/>
      <Task title="Reply to Maya re: hiring loop feedback" pill="Inbox" pillColor={TOKENS.inkMuted} onClick={onTaskClick}/>
      <Task title="Text Lucien + Fabi about Sat dinner" pill="Personal" pillColor={TOKENS.amber} soft="today" onClick={onTaskClick}/>
    </div>
  </div>
);

// Inbox view
const InboxView = ({ inboxItems, onApprove, onSkip }) => (
  <div style={{flex:1, overflow:'auto', padding: '0'}}>
    <div style={{padding: '14px 14px 14px'}}>
      {inboxItems.map((item, i) => (
        <InboxCard key={item.id} item={item} onApprove={onApprove} onSkip={onSkip}/>
      ))}
      {inboxItems.length === 0 && (
        <div style={{textAlign:'center', padding: 40, color: TOKENS.inkMuted, fontSize: 13}}>
          <div style={{fontSize: 48, marginBottom: 12, opacity: 0.4}}>✓</div>
          Inbox zero. See you Friday.
        </div>
      )}
    </div>
  </div>
);

const InboxCard = ({ item, onApprove, onSkip }) => (
  <div style={{
    background:'#fff', border: `1px solid ${TOKENS.line}`, borderRadius: TOKENS.radius,
    padding: 12, marginBottom: 8,
    transition: 'all .3s ease',
  }}>
    <div style={{display:'flex', alignItems:'center', gap: 8, marginBottom: 8}}>
      <Icon name={item.source} size={14} style={{color: item.sourceColor}}/>
      <div style={{fontSize: 11, color: TOKENS.inkMuted, flex: 1, minWidth: 0, textOverflow:'ellipsis', overflow:'hidden', whiteSpace:'nowrap'}}>{item.meta}</div>
    </div>
    <div style={{fontSize: 14, fontWeight: 500, marginBottom: 8, lineHeight: 1.3}}>{item.title}</div>
    <div style={{display:'flex', flexWrap:'wrap', gap: 5, marginBottom: 10}}>
      <MiniChip icon="folder" label={item.project} color={TOKENS.blue}/>
      {item.when && <MiniChip icon="cal" label={item.when} color={TOKENS.rose}/>}
    </div>
    <div style={{display:'flex', gap: 6}}>
      <button onClick={() => onApprove(item.id)} style={{
        flex: 1, border:'none', background: TOKENS.ink, color:'#fff',
        padding: '7px 10px', borderRadius: 16, fontSize: 12, fontFamily:'inherit',
        cursor:'pointer', fontWeight: 500,
      }}>Approve & schedule</button>
      <button onClick={() => onSkip(item.id)} style={{
        border: `1px solid ${TOKENS.line}`, background: '#fff', color: TOKENS.inkMuted,
        padding: '7px 10px', borderRadius: 16, fontSize: 12, fontFamily:'inherit', cursor:'pointer',
      }}>Skip</button>
    </div>
  </div>
);

const MiniChip = ({ icon, label, color }) => (
  <div style={{
    display:'inline-flex', alignItems:'center', gap: 4,
    fontSize: 11, color, background: 'oklch(from ' + color + ' 0.97 calc(c * 0.3) h)',
    padding: '3px 8px', borderRadius: 10, fontWeight: 500,
  }}>
    {icon && <Icon name={icon} size={11}/>} {label}
  </div>
);

// Projects view
const ProjectsView = () => (
  <div style={{flex:1, overflow:'auto', padding: '14px 14px'}}>
    <div style={{display:'flex', flexDirection:'column', gap: 10}}>
      <ProjectCard name="Q3 board deck" kind="Work · Q3 planning" progress={0.2} due="Fri" color={TOKENS.blue}/>
      <ProjectCard name="Acme contract" kind="Work · Legal review" progress={0.5} due="Tue" color={TOKENS.blue}/>
      <ProjectCard name="Hiring loop" kind="Work · 5 candidates" progress={0.65} due="Rolling" color={TOKENS.blue}/>
      <ProjectCard name="Home & admin" kind="Personal" progress={0.35} due="Rolling" color={TOKENS.amber}/>
      <ProjectCard name="Birthday dinner for Mira" kind="Social" progress={0.4} due="Sat" color={TOKENS.rose}/>
    </div>
  </div>
);

const ProjectCard = ({ name, kind, progress, due, color }) => (
  <div style={{
    background:'#fff', border: `1px solid ${TOKENS.line}`, borderRadius: TOKENS.radius,
    padding: 14, cursor:'pointer',
  }}>
    <div style={{display:'flex', alignItems:'center', gap: 10, marginBottom: 10}}>
      <div style={{width: 10, height: 10, borderRadius: 3, background: color, flexShrink: 0}}/>
      <div style={{flex: 1, minWidth: 0}}>
        <div style={{fontSize: 14, fontWeight: 500}}>{name}</div>
        <div style={{fontSize: 11, color: TOKENS.inkMuted, marginTop: 2}}>{kind}</div>
      </div>
      <div style={{fontSize: 11, color: TOKENS.inkMuted}}>{due}</div>
    </div>
    <div style={{height: 4, background: TOKENS.bgSunken, borderRadius: 2, overflow:'hidden'}}>
      <div style={{height: '100%', width: `${progress * 100}%`, background: color, transition: 'width .3s'}}/>
    </div>
  </div>
);

Object.assign(window, { PanelTabBar, TodayView, InboxView, ProjectsView, Task, SectionLabel });
