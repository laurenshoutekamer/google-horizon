// Google Calendar-adjacent chrome + week grid
// Original components; takes inspiration from Calendar but copies nothing.

// Calendar chrome shares the same surface as the menu rail (Google Workspace
// pattern - Gmail, Calendar, Drive all sit on one neutral). The only visual\n// distinction between panels is the border between them.
const CAL_CHROME_BG = TOKENS.bg;
const CAL_CHROME_LINE = TOKENS.line;

const CalChrome = ({ children }) => (
  <div style={{
    width: '100%', height: '100%', display: 'flex', flexDirection: 'column',
    fontFamily: TOKENS.fontUI, color: TOKENS.ink, background: CAL_CHROME_BG,
  }}>
    <div style={{
      height: 60, display: 'flex', alignItems: 'center', padding: '0 18px',
      borderBottom: `1px solid ${CAL_CHROME_LINE}`, gap: 16, flexShrink: 0,
      background: CAL_CHROME_BG,
    }}>
      <div style={{display:'flex', alignItems:'center', gap:10}}>
        <span style={{fontSize: 20, fontWeight: 400, letterSpacing: -0.2, color: TOKENS.inkSoft}}>Calendar</span>
      </div>
      <div style={{width: 14}}/>
      <button style={{
        border: `1px solid ${CAL_CHROME_LINE}`, background: '#fff',
        padding: '6px 14px', borderRadius: 6, fontSize: 13, color: TOKENS.ink,
        fontFamily: 'inherit', cursor: 'pointer',
      }}>Today</button>
      <div style={{display:'flex', gap:4, color: TOKENS.inkSoft}}>
        <Icon name="chevLt" size={20}/>
        <Icon name="chevRt" size={20}/>
      </div>
      <div style={{fontSize: 18, fontWeight: 400, letterSpacing: -0.3}}>May 2026</div>
      <div style={{flex: 1}}/>
      <div style={{display:'flex', alignItems:'center', gap: 14, color: TOKENS.inkSoft}}>
        <Icon name="search" size={20}/>
        <div style={{
          border: `1px solid ${CAL_CHROME_LINE}`, padding: '4px 12px', borderRadius: 14,
          fontSize: 13, color: TOKENS.ink, display:'flex', alignItems:'center', gap:6,
          background: '#fff',
        }}>Week <Icon name="chevDn" size={14}/></div>
      </div>
    </div>
    <div style={{flex: 1, display: 'flex', minHeight: 0}}>{children}</div>
  </div>
);

const CalSidebar = () => {
  const days = [];
  const firstDay = 3; const daysInMonth = 30; let d = 1;
  for (let row = 0; row < 6; row++) {
    const cells = [];
    for (let col = 0; col < 7; col++) {
      if (row === 0 && col < firstDay) cells.push(null);
      else if (d > daysInMonth) cells.push(null);
      else cells.push(d++);
    }
    days.push(cells);
  }
  return (
    <div style={{
      width: 240, borderRight: `1px solid ${CAL_CHROME_LINE}`, flexShrink: 0,
      display: 'flex', flexDirection: 'column', padding: '16px 12px',
      background: CAL_CHROME_BG,
    }}>
      <button style={{
        alignSelf: 'flex-start', display:'flex', alignItems:'center', gap: 10,
        padding: '10px 18px 10px 14px', borderRadius: 16, border: 'none',
        background: '#fff', boxShadow: '0 1px 3px rgba(0,0,0,.08), 0 1px 2px rgba(0,0,0,.04)',
        fontFamily: 'inherit', fontSize: 14, color: TOKENS.ink, cursor: 'pointer', marginBottom: 20,
      }}>
        <Icon name="plus" size={18}/> Create
      </button>
      <div style={{padding: '0 8px'}}>
        <div style={{display:'flex', justifyContent:'space-between', alignItems:'center', fontSize: 13, padding: '4px 0 8px'}}>
          <span style={{fontWeight: 500}}>April 2026</span>
          <div style={{display:'flex', gap:4, color: TOKENS.inkMuted}}>
            <Icon name="chevLt" size={16}/><Icon name="chevRt" size={16}/>
          </div>
        </div>
        <div style={{display:'grid', gridTemplateColumns:'repeat(7, 1fr)', fontSize: 11, color: TOKENS.inkMuted, marginBottom: 2}}>
          {['S','M','T','W','T','F','S'].map((d,i) => <div key={i} style={{textAlign:'center', padding: 4}}>{d}</div>)}
        </div>
        <div style={{display:'grid', gridTemplateColumns:'repeat(7, 1fr)', fontSize: 12}}>
          {days.flat().map((n, i) => (
            <div key={i} style={{
              height: 26, display:'flex', alignItems:'center', justifyContent:'center',
              color: n === 29 ? '#fff' : (n ? TOKENS.ink : 'transparent'),
              background: n === 29 ? TOKENS.blue : 'transparent',
              borderRadius: 13,
            }}>{n || '·'}</div>
          ))}
        </div>
      </div>
      <div style={{marginTop: 24, padding: '0 8px'}}>
        <div style={{fontSize: 12, color: TOKENS.inkSoft, padding: '6px 0', fontWeight: 500}}>My calendars</div>
        {[
          ['Work', TOKENS.blue],
          ['Personal', TOKENS.amber],
          ['Social', TOKENS.rose],
        ].map(([n, c]) => (
          <div key={n} style={{display:'flex', alignItems:'center', gap: 10, padding: '6px 2px', fontSize: 13, color: TOKENS.inkSoft}}>
            <div style={{width: 14, height: 14, borderRadius: 3, background: c}}/>
            {n}
          </div>
        ))}
      </div>
    </div>
  );
};

// Week grid. `events` are objects with {day, start, end, title, color?, kind?, soft?, tasks?, id?, pending?}
// Supports drag-to-move via onMoveEvent(id, day, start). ghost prop shows a translucent preview.
const WeekGrid = ({ events = [], highlightDay = 2, onMoveEvent, onEventClick, activeEventId }) => {
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  const dates = [4, 5, 6, 7, 8, 9, 10];
  const gridRef = React.useRef(null);
  const scrollRef = React.useRef(null);
  const [drag, setDrag] = React.useState(null);

  // Measure available vertical space and adapt: prefer showing MORE hours over
  // making blocks dramatically taller. Block height nudges up only modestly.
  const [availH, setAvailH] = React.useState(676);
  React.useLayoutEffect(() => {
    if (!scrollRef.current) return;
    const ro = new ResizeObserver((entries) => {
      for (const entry of entries) setAvailH(entry.contentRect.height);
    });
    ro.observe(scrollRef.current);
    return () => ro.disconnect();
  }, []);

  // Default window 9a–10p (13h) at 64px. If we have more space, extend the
  // hour range outward (earlier morning, later night) before growing rows.
  // We bumped the base from 52→64 so 15-minute admin tasks have enough
  // vertical space to render their title legibly.
  const baseHourHeight = 64;
  const maxHourHeight = 78;
  const minStart = 6, maxEnd = 24; // can stretch from 6am to midnight
  const dfltStart = 9, dfltEnd = 22;
  let startHour = dfltStart, endHour = dfltEnd, hourHeight = baseHourHeight;
  if (availH > 0) {
    // First, see how many hours fit at base height.
    let fit = Math.floor(availH / baseHourHeight);
    fit = Math.max(dfltEnd - dfltStart, Math.min(maxEnd - minStart, fit));
    // Expand range symmetrically-ish around the default window.
    const extra = fit - (dfltEnd - dfltStart);
    const extendBefore = Math.min(dfltStart - minStart, Math.ceil(extra / 2));
    const extendAfter  = Math.min(maxEnd - dfltEnd, extra - extendBefore);
    startHour = dfltStart - extendBefore;
    endHour   = dfltEnd + extendAfter;
    const span = endHour - startHour;
    // Use any leftover pixels to grow rows up to maxHourHeight.
    hourHeight = Math.min(maxHourHeight, Math.max(baseHourHeight, Math.floor(availH / span)));
  }
  const hours = []; for (let h = startHour; h < endHour; h++) hours.push(h);
  const totalHeight = hours.length * hourHeight;

  const onPointerDown = (e, ev) => {
    if (!onMoveEvent) return;
    e.preventDefault(); e.stopPropagation();
    setDrag({id: ev.id, day: ev.day, start: ev.start, end: ev.end, dur: ev.end - ev.start, startX: e.clientX, startY: e.clientY, dx: 0, dy: 0});
  };
  React.useEffect(() => {
    if (!drag) return;
    const onMove = (e) => {
      setDrag(d => d ? {...d, dx: e.clientX - d.startX, dy: e.clientY - d.startY} : null);
    };
    const onUp = () => {
      setDrag(d => {
        if (!d) return null;
        const colWidth = (gridRef.current?.clientWidth - 56) / 7 || 100;
        const newDay = Math.max(0, Math.min(6, d.day + Math.round(d.dx / colWidth)));
        const snap = 0.5;
        const deltaH = Math.round((d.dy / hourHeight) / snap) * snap;
        const newStart = Math.max(startHour, Math.min(endHour - d.dur, d.start + deltaH));
        onMoveEvent && onMoveEvent(d.id, newDay, newStart);
        return null;
      });
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
  }, [drag, onMoveEvent]);

  return (
    <div ref={gridRef} style={{flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', background: '#fff', overflow: 'hidden'}}>
      <div style={{display: 'grid', gridTemplateColumns: '56px repeat(7, 1fr)', borderBottom: `1px solid ${TOKENS.line}`, flexShrink: 0}}>
        <div/>
        {days.map((d, i) => (
          <div key={d} style={{padding: '10px 0 12px', textAlign: 'center', borderLeft: `1px solid ${TOKENS.line}`}}>
            <div style={{fontSize: 11, color: TOKENS.inkMuted, fontWeight: 500, letterSpacing: 0.6}}>{d}</div>
            <div style={{
              fontSize: 26, fontWeight: 400, marginTop: 2,
              color: i === highlightDay ? '#fff' : TOKENS.ink,
              background: i === highlightDay ? TOKENS.blue : 'transparent',
              width: 40, height: 40, borderRadius: 20, margin: '2px auto 0',
              display:'flex', alignItems:'center', justifyContent:'center', letterSpacing: -0.5,
            }}>{dates[i]}</div>
          </div>
        ))}
      </div>
      <div ref={scrollRef} style={{flex: 1, overflow: 'auto', position: 'relative'}}>
        <div style={{display: 'grid', gridTemplateColumns: '56px repeat(7, 1fr)', height: totalHeight, position: 'relative'}}>
          <div style={{position: 'relative'}}>
            {hours.map(h => (
              <div key={h} style={{height: hourHeight, fontSize: 10, color: TOKENS.inkMuted, textAlign: 'right', paddingRight: 8, paddingTop: 2}}>
                {h === startHour ? '' : `${((h + 11) % 12) + 1} ${h < 12 ? 'AM' : 'PM'}`}
              </div>
            ))}
          </div>
          {days.map((d, dayIdx) => (
            <div key={d} style={{position: 'relative', borderLeft: `1px solid ${TOKENS.line}`}}>
              {hours.map(h => <div key={h} style={{height: hourHeight, borderBottom: `1px solid ${TOKENS.line}`}}/>)}
              {dayIdx === highlightDay && (() => {
                const nowTop = (10.5 - startHour) * hourHeight;
                return (<>
                  <div style={{position: 'absolute', left: 0, right: 0, top: nowTop, borderTop: `2px solid ${TOKENS.rose}`, zIndex: 4}}/>
                  <div style={{position: 'absolute', left: -5, top: nowTop - 5, width: 10, height: 10, borderRadius: 5, background: TOKENS.rose, zIndex: 4}}/>
                </>);
              })()}
              {events.filter(e => e.day === dayIdx).map((e) => {
                const isDragging = drag && drag.id === e.id;
                const top = (e.start - startHour) * hourHeight;
                const rawHeight = (e.end - e.start) * hourHeight - 2;
                // Floor short events at ~22px so their title is always readable;
                // visual height stays single-line for anything <30 minutes.
                const height = Math.max(rawHeight, 22);
                const isShort = (e.end - e.start) < 0.5;
                const isTravel = e.kind === 'travel';
                const isAi = e.kind === 'ai';
                const isPending = e.pending;
                const active = activeEventId === e.id;
                if (isTravel) {
                  // Travel: same chrome as a normal time block, but rendered
                  // in a soft neutral grey so commute reads as travel without
                  // breaking the visual rhythm of the column. Title is
                  // prefixed with "Travel · " so it's instantly scannable.
                  const travelTitle = /^travel/i.test(e.title) ? e.title : `Travel · ${e.title}`;
                  // Pending travel: see-through neutral fill + dashed outline + italic,
                  // matching the AI-proposed treatment so the whole proposed
                  // schedule (work AND commute) reads as draft until accepted.
                  return (
                    <div key={e.id || `${e.day}-${e.start}-${e.title}`}
                      onPointerDown={(ev) => onPointerDown(ev, e)}
                      onClick={(ev) => { ev.stopPropagation(); onEventClick && onEventClick(e); }}
                      style={{
                        position: 'absolute', top: top + 1, left: 2, right: 2, height,
                        background: isPending
                          ? 'transparent'
                          : 'oklch(0.94 0.004 260)',
                        color: TOKENS.inkSoft,
                        borderRadius: 6, padding: isShort ? '2px 7px 2px 9px' : '4px 7px 4px 9px',
                        border: isPending ? `1px dashed ${TOKENS.inkMuted}` : 'none',
                        boxShadow: active ? `0 0 0 2px ${TOKENS.ink}` : 'none',
                        fontSize: 11, lineHeight: 1.25, overflow: 'hidden',
                        display: 'flex',
                        flexDirection: isShort ? 'row' : 'column',
                        alignItems: isShort ? 'center' : 'stretch',
                        gap: isShort ? 6 : 2,
                        opacity: isDragging ? 0.85 : (isPending ? 0.7 : 1),
                        cursor: onMoveEvent ? 'grab' : 'pointer',
                        transform: isDragging ? `translate(${drag.dx}px, ${drag.dy}px)` : 'none',
                        zIndex: isDragging ? 10 : (active ? 3 : 1),
                        transition: isDragging ? 'none' : 'opacity .25s, box-shadow .15s, background .3s, border .3s, color .3s',
                      }}>
                      <div style={{
                        fontWeight: 500,
                        whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis',
                        flex: isShort ? 1 : 'unset', minWidth: 0,
                        fontStyle: isPending ? 'italic' : 'normal',
                      }}>{travelTitle}</div>
                    </div>
                  );
                }
                return (
                  <div key={e.id || `${e.day}-${e.start}-${e.title}`}
                    onPointerDown={(ev) => onPointerDown(ev, e)}
                    onClick={(ev) => { ev.stopPropagation(); onEventClick && onEventClick(e); }}
                    style={{
                      position: 'absolute', top: top + 1, left: 2, right: 2, height,
                      // Once committed, AI-proposed events render exactly like
                      // a normal calendar event in the same project color.
                      // Pending: faint diagonal hatch + dashed outline so the
                      // proposed schedule reads as "draft" against the rest.
                      background: isAi && isPending
                        ? `repeating-linear-gradient(135deg, ${e.color || TOKENS.blue}22 0 6px, transparent 6px 12px)`
                        : (e.color || TOKENS.blue),
                      borderRadius: 6, padding: isShort ? '2px 7px 2px 9px' : '4px 7px 4px 9px',
                      color: isAi && isPending ? (e.color || TOKENS.ink) : '#fff',
                      fontSize: 11, lineHeight: 1.25, overflow: 'hidden',
                      border: isAi && isPending ? `1px dashed ${e.color || TOKENS.blue}` : 'none',
                      boxShadow: active ? `0 0 0 2px ${TOKENS.ink}` : (isAi && isPending ? 'none' : '0 1px 2px rgba(0,0,0,.04)'),
                      display: 'flex',
                      flexDirection: isShort ? 'row' : 'column',
                      alignItems: isShort ? 'center' : 'stretch',
                      gap: isShort ? 6 : 2,
                      cursor: onMoveEvent ? 'grab' : 'pointer',
                      transform: isDragging ? `translate(${drag.dx}px, ${drag.dy}px)` : 'none',
                      zIndex: isDragging ? 10 : (active ? 3 : 1),
                      // Proposed events sit at ~0.7 opacity so they read as
                      // see-through against placed events at full opacity.
                      opacity: isDragging ? 0.85 : (isPending ? 0.7 : 1),
                      transition: isDragging ? 'none' : 'opacity .25s, box-shadow .15s, background .3s, border .3s, color .3s',
                    }}>
                    <div style={{
                      fontWeight: 600,
                      whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                      flex: isShort ? 1 : 'unset', minWidth: 0,
                      fontStyle: isAi && isPending ? 'italic' : 'normal',
                    }}>{e.title}</div>
                    {e.tasks && e.tasks.map((t, ti) => (
                      <div key={ti} style={{fontSize: 10, opacity: 0.85, display:'flex', alignItems:'center', gap:3}}>
                        <Icon name="check" size={9} stroke={2}/>{t}
                      </div>
                    ))}
                    {e.subtitle && <div style={{fontSize: 10, opacity: 0.8}}>{e.subtitle}</div>}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { CalChrome, CalSidebar, WeekGrid });
