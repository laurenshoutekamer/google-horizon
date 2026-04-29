// Check-in conversational engine - week-planning demo flow
//
// ⚠️ DIALOG CONTRACT - DO NOT REMOVE TURNS ⚠️
// The user/AI conversation defined in CHECKIN_SCRIPT below is the canonical
// demo narrative. Nothing should ever be REMOVED from what the user or AI
// say to each other. Edits may only ENHANCE existing turns: rewording,
// lengthening, tone adjustments, adding new turns, etc. If a step (e.g.
// the Saturday-yoga adjust turn) goes missing, restore it - do not
// "simplify" the script.
//
// Demo arc (Wed May 6, planning Mon May 4 → Sun May 10):
// 1. User opens by typing "let's plan next week including the weekend"
// 2. AI sets context, asks about energy/goal for the week (genz tone OK)
// 3. User answers (typed)
// 4. AI proposes 4 Charles Prime Rib reservation (Friday 8:45) + invites
// 5. User approves and picks invitees
// 6. AI confirms reservation + invites sent
// 7. AI drops the rest of the "now" tasks into the calendar (pending state)
// 8. User pushes back: "this looks bad, shift my free day to Saturday -
//    not gonna make yoga that early after the dinner"
// 9. AI regenerates with Saturday off + Sunday active, asks for confirm
// 10. User commits → events flip from pending to definitive

const CONTACTS = [
  { id: 'fabi',    name: 'Fabi',    sub: 'last seen 3 mo ago' },
  { id: 'lucien',  name: 'Lucien',  sub: '3rd dinner attempt' },
  { id: 'mira',    name: 'Mira',    sub: 'birthday next week' },
  { id: 'jordan',  name: 'Jordan',  sub: 'in town this weekend' },
  { id: 'priya',   name: 'Priya',   sub: 'usual Friday crew' },
];

const CHECKIN_SCRIPT = [
  // Step 1 - User-initiated open. The user types something like
  // "let's plan next week including the weekend". The AI gives a general
  // ack and immediately asks the energy/goal question.
  {
    id: 'open',
    from: 'ai',
    kind: 'open',
    text: "On it - I'll plan Mon May 4 through Sun May 11, weekend included. I've got your prioritized inbox already, so this should be quick.",
    followup:
      "One thing before I start: how are you feeling this week? Sick / tired and want me to keep it loose, or do you want to go hard and push the Q3 board deck across the finish line by Friday?",
    chips: [
      { label: "kinda fried tbh, keep it chill",          value: 'tired-deadline', next: 'dinner' },
      { label: "locked in, let's send the deck Friday",   value: 'hard',           next: 'dinner' },
      { label: "somewhere in between, normal week",       value: 'middle',         next: 'dinner' },
    ],
    typed: true, // user input was typed, not chip-picked
  },

  // Step 2 - Restaurant booking + invites. Typed Y/N - feels like a quick
  // text reply, not a form choice.
  {
    id: 'dinner',
    from: 'ai',
    kind: 'dinner',
    text: "One more - there's a table for 4 at 4 Charles Prime Rib this Friday at 8:45 PM. It's been on your Maps saved list for months and they almost never have openings. Want me to grab it?",
    chips: [
      { label: "omg yes please book it, been wanting this forever", value: 'book', next: 'invites' },
      { label: "nah skip it this week, not feeling it",              value: 'skip', next: 'confirm' },
    ],
    typed: true,
  },

  // Step 3 - Multi-select contact picker (only if 'book' was chosen)
  {
    id: 'invites',
    from: 'ai',
    kind: 'invites',
    text: "Who should I invite? Pick up to 3 - I'll draft the text in your voice.",
    multiSelect: true, // special UI: contact chips with checkmarks
    next: 'confirm',
  },

  // Step 4 - Confirmation
  {
    id: 'confirm',
    from: 'ai',
    kind: 'confirm',
    text: "Done - confirmation incoming. Now let me lay out the rest of the week.",
    auto: true, // no chips, advances automatically
    next: 'summary',
  },

  // Step 5 - Initial proposal. User can commit or ask for an adjustment.
  {
    id: 'summary',
    from: 'ai',
    kind: 'summary',
    text: "Here's the initial proposal. Mon/Tue front-load the deck chain, Wed/Thu finish it, Fri ships and you're at 4 Charles by 8:45. Weekend is light - I left \"Mom - call back\" in your Now bucket so you can drop it whenever feels right. Anything feel off?",
    chips: [
      { label: "nah this looks bad - shift my free day to saturday, not gonna make yoga that early after the dinner", value: 'satOff', next: 'satOff' },
      { label: "actually can we tweak something else",          value: 'adjust', next: 'adjust' },
      { label: "looks clean, lock it in",                       value: 'commit', next: 'done' },
    ],
    typed: true,
  },

  // Step 6 - User pushes back on the proposal. The canonical demo answer
  // is the Saturday-shift one - the user doesn't want to wake up for
  // 9 AM yoga the morning after a late 4 Charles dinner, so they ask the
  // AI to flip the off-day from Sunday to Saturday.
  {
    id: 'adjust',
    from: 'ai',
    kind: 'adjust',
    text: "Sure - what would you like to change? You can describe it in your own words or pick a quick option.",
    chips: [
      { label: "nah this looks bad, shift my free day to saturday - not gonna make yoga that early after the dinner", value: 'satOff',  next: 'satOff' },
      { label: "shift everything earlier, i'm a morning girlie now",  value: 'earlier', next: 'satOff' },
      { label: "lighten friday a bit, don't wanna be cooked",         value: 'lighten', next: 'satOff' },
    ],
    typed: true,
  },

  // Step 7 - AI acknowledges the adjustment, regenerates with Saturday
  // off + everything moved to Sunday, then asks for confirmation.
  {
    id: 'satOff',
    from: 'ai',
    kind: 'satOff',
    text: "Yeah, fair - 9 AM yoga after Friday dinner was rough. I moved your Saturday errands and yoga to Sunday morning. Saturday is fully off now. Take a look?",
    chips: [
      { label: "yep that's it, lock it in",            value: 'commit', next: 'done' },
      { label: "one more tweak coming",                value: 'more',   next: 'done' },
    ],
    typed: true,
  },
];

// ─────────────────────── Bubble + atomic UI ──────────────────────────────

const Bubble = ({ from, children, subtle }) =>
  <div style={{
    marginBottom: 14, display: 'flex',
    justifyContent: from === 'user' ? 'flex-end' : 'flex-start',
    animation: 'fadeUp .35s ease',
  }}>
    <div style={{
      maxWidth: '90%',
      background: from === 'user' ? TOKENS.blue : '#fff',
      color: from === 'user' ? '#fff' : TOKENS.ink,
      padding: from === 'user' ? '9px 14px' : '12px 14px',
      borderRadius: from === 'user' ? '18px 18px 4px 18px' : '4px 18px 18px 18px',
      border: from === 'user' ? 'none' : `1px solid ${TOKENS.line}`,
      fontSize: 14, lineHeight: 1.5,
      fontFamily: TOKENS.fontUI,
      fontWeight: 400,
    }}>
      {children}
      {subtle && <div style={{ fontSize: 11, color: TOKENS.inkMuted, marginTop: 6, fontFamily: TOKENS.fontUI, fontStyle: 'italic' }}>{subtle}</div>}
    </div>
  </div>;

// Suggestion chip - clean white pill. Crisp, neutral, one register; we
// just bump the weight on the recommended choice. Labels stay short
// (one word where possible) so the chip rail reads as quick replies.
const Chip = ({ label, onClick, primary }) =>
  <button onClick={onClick} style={{
    border: `1px solid ${TOKENS.line}`,
    background: '#fff',
    color: TOKENS.ink,
    padding: '7px 14px', borderRadius: 999,
    fontSize: 13, fontFamily: TOKENS.fontUI,
    fontWeight: primary ? 600 : 500,
    letterSpacing: -0.1,
    cursor: 'pointer', whiteSpace: 'nowrap',
    boxShadow: '0 1px 2px rgba(0,0,0,.04)',
    transition: 'transform .08s ease, background .15s, border-color .15s',
  }}
  onMouseEnter={(e) => { e.currentTarget.style.background = TOKENS.bgSunken; e.currentTarget.style.borderColor = TOKENS.inkFaint; }}
  onMouseLeave={(e) => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = TOKENS.line; }}
  onMouseDown={(e)  => { e.currentTarget.style.transform = 'scale(.97)'; }}
  onMouseUp={(e)    => { e.currentTarget.style.transform = 'none'; }}>
    {label}
  </button>;

const TypingDots = () =>
  <div style={{ display: 'flex', gap: 4, padding: '10px 14px' }}>
    {[0, 1, 2].map(i =>
      <div key={i} style={{
        width: 6, height: 6, borderRadius: 3, background: TOKENS.inkFaint,
        animation: `bounce 1.3s ${i * 0.15}s infinite ease-in-out`,
      }}/>
    )}
  </div>;

// ─────────────────────── SideEffect cards ────────────────────────────────

const SideEffect = ({ kind, answer }) => {
  if (kind === 'momcall') {
    const labels = { short: 'Quick (15m)', medium: 'Catch-up (30m)', long: 'Long (1h)' };
    return (
      <InlinePreview icon="users" tint={TOKENS.roseSoft} iconColor={TOKENS.rose}>
        <div style={{ fontSize: 12, color: TOKENS.rose, fontWeight: 600, letterSpacing: 0.5 }}>SCHEDULED</div>
        <div style={{ fontSize: 13, fontWeight: 500, marginTop: 2 }}>Mom - call back</div>
        <div style={{ fontSize: 11, color: TOKENS.inkMuted, marginTop: 2 }}>Sun 4:00 PM · {labels[answer] || 'duration set'}</div>
      </InlinePreview>
    );
  }
  if (kind === 'dinner') {
    if (answer === 'skip') return (
      <InlinePreview icon="x" tint={TOKENS.bgSunken} iconColor={TOKENS.inkMuted}>
        <div style={{ fontSize: 13, fontWeight: 500 }}>Skipped - I'll re-surface next week</div>
      </InlinePreview>
    );
    return (
      <InlinePreview icon="cal" tint={TOKENS.roseSoft} iconColor={TOKENS.rose}>
        <div style={{ fontSize: 12, color: TOKENS.rose, fontWeight: 600, letterSpacing: 0.5 }}>RESERVATION HELD</div>
        <div style={{ fontSize: 13, fontWeight: 500, marginTop: 2 }}>4 Charles Prime Rib · Fri 8:45 PM</div>
        <div style={{ fontSize: 11, color: TOKENS.inkMuted, marginTop: 2 }}>Table for 4 · 121 Charles St</div>
      </InlinePreview>
    );
  }
  if (kind === 'invites') {
    const names = (answer || []).map(id => CONTACTS.find(c => c.id === id)?.name).filter(Boolean);
    return (
      <InlinePreview icon="users" tint={TOKENS.blueSoft} iconColor={TOKENS.blue}>
        <div style={{ fontSize: 12, color: TOKENS.blue, fontWeight: 600, letterSpacing: 0.5 }}>INVITES SENT</div>
        <div style={{ fontSize: 13, fontWeight: 500, marginTop: 2 }}>{names.join(', ')}</div>
        <div style={{ fontSize: 11, color: TOKENS.inkMuted, marginTop: 2 }}>Text drafted in your voice · awaiting reply</div>
      </InlinePreview>
    );
  }
  if (kind === 'confirm') {
    return (
      <InlinePreview icon="check" tint={TOKENS.greenSoft} iconColor={TOKENS.green}>
        <div style={{ fontSize: 12, color: TOKENS.green, fontWeight: 600, letterSpacing: 0.5 }}>CONFIRMED</div>
        <div style={{ fontSize: 13, fontWeight: 500, marginTop: 2 }}>Reservation booked · invites delivered</div>
        <div style={{ fontSize: 11, color: TOKENS.inkMuted, marginTop: 2 }}>Adding the rest of your week now…</div>
      </InlinePreview>
    );
  }
  if (kind === 'satOff') {
    return (
      <InlinePreview icon="refresh" tint={TOKENS.amberSoft} iconColor={TOKENS.amber}>
        <div style={{ fontSize: 12, color: TOKENS.amber, fontWeight: 600, letterSpacing: 0.5 }}>REGENERATED</div>
        <div style={{ fontSize: 13, fontWeight: 500, marginTop: 2 }}>Saturday cleared · errands & yoga moved to Sunday</div>
        <div style={{ fontSize: 11, color: TOKENS.inkMuted, marginTop: 2 }}>Take a look on the right.</div>
      </InlinePreview>
    );
  }
  return null;
};

const InlinePreview = ({ icon, tint, iconColor, children }) =>
  <div style={{
    marginTop: 4, marginBottom: 14, padding: '10px 12px', borderRadius: 12,
    background: tint, border: `1px solid ${TOKENS.line}`,
    display: 'flex', alignItems: 'flex-start', gap: 10,
    animation: 'slideIn .35s ease',
  }}>
    <div style={{
      width: 28, height: 28, borderRadius: 8, background: '#fff',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      color: iconColor, flexShrink: 0, border: `1px solid ${TOKENS.line}`,
    }}>
      <Icon name={icon} size={16} stroke={2}/>
    </div>
    <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
  </div>;

// ─────────────────────── Contact picker ──────────────────────────────────

const ContactPicker = ({ onConfirm }) => {
  const [picked, setPicked] = React.useState({ fabi: true, lucien: true });
  const toggle = (id) => setPicked(p => ({ ...p, [id]: !p[id] }));
  const list = Object.keys(picked).filter(k => picked[k]);
  return (
    <div style={{
      marginBottom: 14, padding: 12, background: '#fff',
      border: `1px solid ${TOKENS.line}`, borderRadius: 12,
      animation: 'fadeUp .35s ease',
    }}>
      <div style={{ fontSize: 11, color: TOKENS.inkMuted, fontWeight: 600,
                    letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 }}>
        Top contacts
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {CONTACTS.map(c => {
          const on = !!picked[c.id];
          return (
            <button key={c.id} onClick={() => toggle(c.id)} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '8px 8px',
              border: 'none', borderRadius: 8, cursor: 'pointer',
              background: on ? TOKENS.blueTint : 'transparent',
              fontFamily: TOKENS.fontUI, textAlign: 'left',
              transition: 'background .15s',
            }}
            onMouseEnter={e => { if (!on) e.currentTarget.style.background = TOKENS.bgSunken; }}
            onMouseLeave={e => { if (!on) e.currentTarget.style.background = 'transparent'; }}>
              <span style={{
                width: 18, height: 18, borderRadius: 5, flexShrink: 0,
                border: `1.5px solid ${on ? TOKENS.blue : TOKENS.inkFaint}`,
                background: on ? TOKENS.blue : 'transparent',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>
                {on && <Icon name="check" size={11} stroke={2.6} style={{color: '#fff'}}/>}
              </span>
              <span style={{
                width: 28, height: 28, borderRadius: 14, flexShrink: 0,
                background: TOKENS.bgSunken, color: TOKENS.inkSoft,
                fontSize: 12, fontWeight: 600,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
              }}>{c.name[0]}</span>
              <span style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 500, color: TOKENS.ink }}>{c.name}</div>
                <div style={{ fontSize: 11, color: TOKENS.inkMuted, marginTop: 1 }}>{c.sub}</div>
              </span>
            </button>
          );
        })}
      </div>
      <button onClick={() => onConfirm(list)} disabled={list.length === 0} style={{
        marginTop: 10, width: '100%', border: 'none',
        background: list.length ? TOKENS.ink : TOKENS.bgSunken,
        color: list.length ? '#fff' : TOKENS.inkMuted,
        padding: '8px 14px', borderRadius: 18,
        fontSize: 13, fontFamily: TOKENS.fontUI, fontWeight: 500,
        cursor: list.length ? 'pointer' : 'default',
      }}>
        Send {list.length} {list.length === 1 ? 'invite' : 'invites'}
      </button>
    </div>
  );
};

// ─────────────────────── Main check-in component ─────────────────────────

const CheckIn = ({ expanded, onCommit, onSideEffect, persistedState, onPersistState }) => {
  const [history, setHistory] = React.useState(() => persistedState?.history || []);
  const [answers, setAnswers] = React.useState(() => persistedState?.answers || {});
  const [typing, setTyping] = React.useState(false);
  const [draft, setDraft] = React.useState('');
  const scrollRef = React.useRef(null);

  // Mirror answers in a ref so the deferred timeouts that fire onCommit
  // can read the latest values without waiting for React state to flush.
  const answersRef = React.useRef(persistedState?.answers || {});
  const setAnswer = (id, val) => {
    answersRef.current = { ...answersRef.current, [id]: val };
    setAnswers(answersRef.current);
  };
  // Build the calendar-screen ctx from collected answers.
  const buildCtx = () => ({
    momDuration: answersRef.current.momcall,
    dinnerChoice: answersRef.current.dinner,
    invites: answersRef.current.invites,
  });

  React.useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [history, typing]);

  // Persist history+answers up to App so chat survives screen switches.
  React.useEffect(() => {
    if (onPersistState) onPersistState({ history, answers });
  }, [history, answers]);

  const started = history.length > 0;
  const current = history[history.length - 1];

  // The user is "ghost-typing" the first message before the AI has even
  // responded. Until they hit Enter, current is undefined.
  const ghostTarget = !started
    ? "let's plan next week (incl. weekend)"
    : (current && current.from === 'ai' && current.chips && current.typed && !answers[current.id])
      ? current.chips[0].label
      : '';

  const waitingForChips    = started && current.from === 'ai' && current.chips && !current.typed && !answers[current.id];
  const waitingForTyped    = started && current.from === 'ai' && current.chips && current.typed && !answers[current.id];
  const waitingForContacts = started && current.from === 'ai' && current.kind === 'invites' && !answers[current.id];

  React.useEffect(() => { setDraft(''); }, [current?.id]);

  // Submit the user's first message → AI responds with "open"
  const submitOpening = () => {
    if (started) return;
    setHistory([{ id: 'open-user', from: 'user', text: "let's plan next week (incl. weekend)" }]);
    setDraft('');
    setTyping(true);
    setTimeout(() => {
      const open = CHECKIN_SCRIPT.find(s => s.id === 'open');
      setHistory(h => [...h, open]);
      setTyping(false);
    }, 1100);
  };

  const pick = (step, chip, displayText) => {
    setAnswer(step.id, chip.value);
    const userMsg = { id: step.id + '-user', from: 'user', text: displayText || chip.label };
    setHistory(h => [...h, userMsg]);
    onSideEffect && onSideEffect(step.kind, chip.value);

    setTyping(true);
    setTimeout(() => {
      // Show the side-effect card. Skip for the open step (handled later
      // by AI bubbles) and for steps where the side-effect was already
      // displayed when the AI bubble landed (satOff regenerated card)
      // or where the user is just confirming a proposal (summary).
      const noFollowupEffect = step.kind === 'open'
        || step.kind === 'summary'
        || step.kind === 'satOff'
        || step.kind === 'adjust';
      if (step.kind && !noFollowupEffect) {
        const effectMsg = { id: step.id + '-user-effect', from: 'effect', kind: step.kind, answer: chip.value };
        setHistory(h => [...h, effectMsg]);
      }
      setTyping(false);

      // Schedule the next step
      const nextId = chip.next;
      if (nextId === 'done') {
        setTimeout(() => onCommit && onCommit('commit', buildCtx()), 600);
        return;
      }
      const nextStep = CHECKIN_SCRIPT.find(s => s.id === nextId);
      if (!nextStep) return;
      setTimeout(() => {
        setTyping(true);
        setTimeout(() => {
          // If we're advancing to the satOff step, kick off the
          // calendar regeneration as the bubble lands.
          if (nextStep.id === 'satOff') {
            // Show a regenerated card right before the AI bubble
            setHistory(h => [...h, { id: 'satOff-effect', from: 'effect', kind: 'satOff' }]);
            onCommit && onCommit('satOff', buildCtx());
          }
          setHistory(h => [...h, nextStep]);
          setTyping(false);
          // Auto-advance for steps marked auto: true
          if (nextStep.auto) {
            setTimeout(() => {
              const after = CHECKIN_SCRIPT.find(s => s.id === nextStep.next);
              if (!after) return;
              // Show the confirm side-effect immediately
              setHistory(h => [...h, { id: nextStep.id + '-effect', from: 'effect', kind: nextStep.kind }]);
              setTyping(true);
              setTimeout(() => {
                setHistory(h => [...h, after]);
                setTyping(false);
                // Trigger calendar populate when summary arrives
                if (after.kind === 'summary') {
                  setTimeout(() => onCommit && onCommit('populate', buildCtx()), 500);
                }
              }, 1200);
            }, 1100);
          }
        }, 850);
      }, 500);
    }, 700);
  };

  // Multi-select contact confirmation
  const confirmContacts = (ids) => {
    setAnswer('invites', ids);
    const names = ids.map(id => CONTACTS.find(c => c.id === id)?.name).filter(Boolean).join(', ');
    setHistory(h => [...h, { id: 'invites-user', from: 'user', text: `Invite ${names}` }]);
    onSideEffect && onSideEffect('invites', ids);
    setTyping(true);
    setTimeout(() => {
      setHistory(h => [...h, { id: 'invites-effect', from: 'effect', kind: 'invites', answer: ids }]);
      setTyping(false);
      const nextStep = CHECKIN_SCRIPT.find(s => s.id === 'confirm');
      setTimeout(() => {
        setTyping(true);
        setTimeout(() => {
          setHistory(h => [...h, nextStep]);
          setTyping(false);
          // confirm step auto-advances
          setTimeout(() => {
            setHistory(h => [...h, { id: 'confirm-effect', from: 'effect', kind: 'confirm' }]);
            setTyping(true);
            setTimeout(() => {
              const summary = CHECKIN_SCRIPT.find(s => s.id === 'summary');
              setHistory(h => [...h, summary]);
              setTyping(false);
              setTimeout(() => onCommit && onCommit('populate', buildCtx()), 500);
            }, 1200);
          }, 1100);
        }, 850);
      }, 500);
    }, 800);
  };

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: TOKENS.bg,
    }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        @keyframes slideIn { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
        @keyframes bounce { 0%, 80%, 100% { transform: translateY(0); opacity:.4 } 40% { transform: translateY(-4px); opacity: 1 } }
      `}</style>
      <div ref={scrollRef} style={{
        flex: 1, overflow: 'auto',
        padding: expanded ? '24px 20%' : '16px 16px 8px',
        display: !started && !typing ? 'flex' : 'block',
        flexDirection: 'column',
        justifyContent: !started && !typing ? 'center' : 'flex-start',
      }}>
        {!started && !typing && (
          <div style={{ textAlign: 'center', animation: 'fadeUp .5s ease', padding: '20px 16px' }}>
            <div style={{
              width: 56, height: 56, borderRadius: 28, background: TOKENS.bgSunken,
              display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 14px',
            }}>
              <HorizonLogo size={32}/>
            </div>
            <div style={{ fontFamily: TOKENS.fontUI, fontSize: 20, color: TOKENS.ink,
                          lineHeight: 1.3, marginBottom: 12, letterSpacing: -0.2, fontWeight: 500 }}>
              Tell me what you'd like to plan.
            </div>
            <div style={{ fontSize: 12, color: TOKENS.inkMuted, marginTop: 8 }}>
              Try: <span style={{ color: TOKENS.ink, fontStyle: 'italic' }}>"let's plan next week"</span>
            </div>
          </div>
        )}

        {history.map((h, i) => {
          if (h.from === 'effect') return <SideEffect key={h.id + '-' + i} kind={h.kind} answer={h.answer}/>;
          if (h.from === 'ai') return (
            <Bubble key={h.id + '-' + i} from="ai">
              <div>{h.text}</div>
              {h.followup && <div style={{ marginTop: 8 }}>{h.followup}</div>}
            </Bubble>
          );
          return <Bubble key={h.id + '-' + i} from={h.from}>{h.text}</Bubble>;
        })}

        {typing && <Bubble from="ai"><TypingDots/></Bubble>}

        {/* Inline chip rail under the latest AI question (chip-only steps) */}
        {waitingForChips && !typing && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 14, marginLeft: 2,
                        animation: 'fadeUp .35s ease' }}>
            {current.chips.map((c, i) => (
              <Chip key={c.value} label={c.label}
                onClick={() => pick(current, c, c.label)}
                primary={i === 0}/>
            ))}
          </div>
        )}

        {/* Contact picker */}
        {waitingForContacts && !typing && (
          <ContactPicker onConfirm={confirmContacts}/>
        )}
      </div>

      {/* Composer */}
      <div style={{ padding: 12, borderTop: `1px solid ${TOKENS.line}`, background: '#fff' }}>
        <form onSubmit={(e) => {
          e.preventDefault();
          if (typing) return;
          if (!started) {
            // Snap to full ghost target if not yet complete, then submit
            if (draft !== ghostTarget) { setDraft(ghostTarget); return; }
            submitOpening();
            return;
          }
          if (waitingForTyped) {
            if (draft !== ghostTarget) { setDraft(ghostTarget); return; }
            const primary = current.chips[0];
            setDraft('');
            pick(current, primary, ghostTarget);
            return;
          }
        }} style={{
          background: TOKENS.bgSunken, borderRadius: 22, padding: '8px 8px 8px 14px',
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          <input
            value={draft}
            onChange={() => {}}
            onKeyDown={(e) => {
              if (typing) return;
              const target = ghostTarget;
              if (e.key === 'Enter') return;
              if (e.key === 'Backspace') {
                e.preventDefault();
                setDraft(d => d.slice(0, -1));
                return;
              }
              if (!target) return;
              if (e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
                e.preventDefault();
                setDraft(d => target.slice(0, d.length + 1));
              }
            }}
            placeholder={!started ? "Type to get started…" : (waitingForTyped ? "Reply…" : "Pick an option above")}
            style={{
              flex: 1, border: 'none', background: 'transparent', outline: 'none',
              fontFamily: TOKENS.fontUI, fontSize: 14, color: TOKENS.ink,
            }}/>
          <button type="button" style={{
            width: 32, height: 32, borderRadius: 16, border: 'none',
            background: 'transparent', color: TOKENS.inkMuted, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}><Icon name="mic" size={18}/></button>
          <button type="submit" style={{
            width: 32, height: 32, borderRadius: 16, border: 'none',
            background: TOKENS.blue, color: '#fff', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            opacity: ghostTarget && draft === ghostTarget ? 1 : 0.5,
          }}><Icon name="send" size={14} stroke={2}/></button>
        </form>
        <div style={{ fontSize: 11, color: TOKENS.inkFaint, textAlign: 'center', marginTop: 8,
                      display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 4 }}>
          <Icon name="sparkle" size={10} stroke={2}/>
          Horizon learns from your answers
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { CheckIn, CHECKIN_SCRIPT });

// ─────────────────────── CalendarGuard ───────────────────────────────────
//
// Shown in the calendar rail (in place of the chat) until both prereqs
// are met: tasks imported on the Tasks page AND prioritized on the
// Prioritize page. Two-step checklist with deep-link buttons.

function CalendarGuard({ tasksImported, tasksPrioritized, setScreen }) {
  const Step = ({ done, label, sub, cta, target, disabled }) => (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 12,
      padding: '14px 14px',
      background: '#fff',
      border: `1px solid ${TOKENS.line}`,
      borderRadius: 12,
      opacity: disabled ? 0.55 : 1,
    }}>
      <div style={{
        width: 22, height: 22, borderRadius: 11, flexShrink: 0,
        background: done ? TOKENS.green : 'transparent',
        border: done ? 'none' : `1.5px solid ${TOKENS.inkFaint}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        marginTop: 1,
      }}>
        {done && <Icon name="check" size={12} stroke={2.6} style={{color:'#fff'}}/>}
      </div>
      <div style={{flex: 1, minWidth: 0}}>
        <div style={{
          fontSize: 13.5, fontWeight: 600, color: TOKENS.ink,
          textDecoration: done ? 'line-through' : 'none',
          textDecorationColor: TOKENS.inkFaint,
        }}>{label}</div>
        <div style={{fontSize: 12, color: TOKENS.inkMuted, marginTop: 3, lineHeight: 1.45}}>{sub}</div>
        {!done && !disabled && (
          <button
            onClick={() => setScreen(target)}
            style={{
              marginTop: 10, border: 'none', cursor: 'pointer',
              background: TOKENS.ink, color: '#fff',
              fontFamily: TOKENS.fontUI, fontSize: 12.5, fontWeight: 500,
              padding: '7px 14px', borderRadius: 999,
            }}>{cta}</button>
        )}
      </div>
    </div>
  );

  return (
    <div style={{
      display: 'flex', flexDirection: 'column', height: '100%',
      background: TOKENS.bg, padding: '20px 16px', gap: 12,
      fontFamily: TOKENS.fontUI,
    }}>
      <div style={{textAlign: 'center', padding: '8px 4px 4px'}}>
        <div style={{
          width: 56, height: 56, borderRadius: 28, background: TOKENS.bgSunken,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          margin: '0 auto 14px',
        }}>
          <HorizonLogo size={32}/>
        </div>
        <div style={{
          fontSize: 17, fontWeight: 500, color: TOKENS.ink,
          letterSpacing: -0.2, lineHeight: 1.3,
        }}>Two quick steps before planning</div>
        <div style={{
          fontSize: 12.5, color: TOKENS.inkMuted, marginTop: 6, lineHeight: 1.5,
        }}>Horizon needs your tasks and your priorities before it can lay out the week.</div>
      </div>
      <div style={{display: 'flex', flexDirection: 'column', gap: 10}}>
        <Step
          done={tasksImported}
          label="1 · Import tasks"
          sub="Connect your sources on the Tasks page so Horizon knows what's on your plate."
          cta="Go to Tasks"
          target="tasks"
        />
        <Step
          done={tasksPrioritized}
          label="2 · Prioritize"
          sub="Sort what's Now, Next and Later - even one task is enough to unlock planning."
          cta="Go to Prioritize"
          target="priority"
          disabled={!tasksImported}
        />
      </div>
      <div style={{flex: 1}}/>
      <div style={{
        fontSize: 11, color: TOKENS.inkFaint, textAlign: 'center',
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
      }}>
        <Icon name="sparkle" size={10} stroke={2}/>
        Chat unlocks once both steps are done
      </div>
    </div>
  );
}

Object.assign(window, { CalendarGuard });
