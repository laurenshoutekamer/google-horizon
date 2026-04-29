// Top-level shell - left rail navigation between the 4 screens.
// Apple/Google-inspired: minimal, lots of whitespace, single accent.

const NAV_ITEMS = [
  { key: 'tasks',    icon: 'list',    label: 'Tasks' },
  { key: 'priority', icon: 'sliders', label: 'Prioritize' },
  { key: 'rules',    icon: 'sparkle', label: 'Rules' },
  { key: 'calendar', icon: 'cal',     label: 'Calendar' },
];

const Rail = ({ screen, setScreen, railSlot, railSlotKind }) => {
  const expanded = !!railSlot;
  const railWidth = expanded ? 420 : 220;
  return (
    <div style={{
      width: railWidth, flexShrink: 0, borderRight: `1px solid ${TOKENS.line}`,
      background: TOKENS.bg, display: 'flex', flexDirection: 'column',
      padding: '18px 12px',
      transition: 'width .35s cubic-bezier(.2,.7,.3,1)',
      overflow: 'hidden',
    }}>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 8, padding: '4px 12px 22px',
        flexShrink: 0,
      }}>
        <HorizonBrand size={22} justify="flex-start"/>
        <span style={{
          fontSize: 9, color: TOKENS.inkMuted, fontWeight: 600, letterSpacing: 0.4,
          border:`1px solid ${TOKENS.line}`, padding:'1px 5px', borderRadius: 4,
          flexShrink: 0,
        }}>BETA</span>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 2, flexShrink: 0}}>
        {NAV_ITEMS.map(item => {
          const active = screen === item.key;
          return (
            <button
              key={item.key}
              onClick={() => setScreen(item.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: 12,
                padding: '9px 12px', borderRadius: 10,
                border: 'none', background: active ? '#fff' : 'transparent',
                boxShadow: active ? '0 1px 2px rgba(0,0,0,.05), 0 0 0 1px rgba(0,0,0,.04)' : 'none',
                color: active ? TOKENS.ink : TOKENS.inkSoft,
                fontFamily: 'inherit', fontSize: 13, fontWeight: active ? 600 : 500,
                cursor: 'pointer', textAlign: 'left', transition: 'background .15s',
              }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = TOKENS.bgSunken; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
            >
              <Icon name={item.icon} size={16} stroke={active ? 2 : 1.7}/>
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Slot - only on calendar (chat) and prioritize (inbox).
          Fills available vertical space. */}
      {railSlot ? (
        <div style={{
          flex: 1, minHeight: 0, marginTop: 18,
          borderTop: `1px solid ${TOKENS.line}`,
          display: 'flex', flexDirection: 'column',
          marginLeft: -12, marginRight: -12,
          overflow: 'hidden',
        }}>
          {railSlot}
        </div>
      ) : (
        <div style={{flex: 1}}/>
      )}

      <div style={{
        display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px',
        borderTop: `1px solid ${TOKENS.line}`, marginTop: 12, paddingTop: 14,
        flexShrink: 0,
      }}>
        <div style={{
          width: 28, height: 28, borderRadius: 14, background: 'oklch(0.75 0.08 50)',
          color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 12, fontWeight: 500,
        }}>LH</div>
        <div style={{flex: 1, minWidth: 0}}>
          <div style={{fontSize: 12, fontWeight: 500, color: TOKENS.ink}}>Lina H.</div>
          <div style={{fontSize: 11, color: TOKENS.inkMuted}}>Personal</div>
        </div>
        <Icon name="gear" size={15} style={{color: TOKENS.inkMuted}}/>
      </div>
    </div>
  );
};

// Page wrapper: standard header + scrollable content
const Page = ({ title, subtitle, action, children }) => (
  <div style={{flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', background: '#fff', overflow: 'hidden'}}>
    <div style={{
      padding: '32px 48px 24px', borderBottom: `1px solid ${TOKENS.line}`,
      display: 'flex', alignItems: 'flex-end', gap: 24, flexShrink: 0,
    }}>
      <div style={{flex: 1, minWidth: 0}}>
        <div style={{fontSize: 26, fontWeight: 500, letterSpacing: -0.6, color: TOKENS.ink}}>{title}</div>
        {subtitle && <div style={{fontSize: 13, color: TOKENS.inkMuted, marginTop: 4, lineHeight: 1.5}}>{subtitle}</div>}
      </div>
      {action}
    </div>
    <div style={{flex: 1, overflow: 'auto'}}>
      {children}
    </div>
  </div>
);

Object.assign(window, { Rail, Page, NAV_ITEMS });
