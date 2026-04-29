// Calendar screen - calendar grid only. Chat lives in the left rail (App).
//
// Demo week: Monday May 4 – Sunday May 10, 2026. Today is Wed May 6.
//
// Every AI-proposed task on this calendar maps 1:1 to a task that exists
// in tasks-screen.jsx (the inbox) and is prioritized in priority-screen.jsx.
// The full chain reads: imported task → prioritized → time-blocked.
//
// Scheduling principles the AI follows:
//   • Daily lunch 12:30–13:30 on days that aren't blocked by meetings.
//   • Minimum 15 min buffer between adjacent blocks (transition time).
//   • Travel chips are full-bleed blocks (same chrome as work events) but
//     with a striped surface so commute is visible without competing.
//   • Heavy cognitive work in mornings, admin in afternoons, social on
//     Friday night, Sunday is a soft day.

// Existing events on the user's calendar before planning this week.
const SEED_EVENTS = [
  // Monday
  {id:'e-mon-standup', day: 0, start: 10,   end: 10.5, title: 'Team stand-up',         color: TOKENS.blue,  recurring: true},
  {id:'e-mon-1on1',    day: 0, start: 14,   end: 15,   title: '1:1 · Sarah',           color: TOKENS.blue},
  {id:'e-mon-gym',     day: 0, start: 18.5, end: 19.5, title: 'Gym',                   color: TOKENS.amber, recurring: true},
  // Tuesday
  {id:'e-tue-standup', day: 1, start: 10,   end: 10.5, title: 'Team stand-up',         color: TOKENS.blue,  recurring: true},
  {id:'e-tue-product', day: 1, start: 13,   end: 14,   title: 'Product review',        color: TOKENS.blue},
  // Wednesday (today)
  {id:'e-wed-standup', day: 2, start: 10,   end: 10.5, title: 'Team stand-up',         color: TOKENS.blue,  recurring: true},
  {id:'e-wed-acme',    day: 2, start: 14,   end: 15.5, title: 'Acme contract sync',    color: TOKENS.blue},
  {id:'e-wed-gym',     day: 2, start: 18.5, end: 19.5, title: 'Gym',                   color: TOKENS.amber, recurring: true},
  // Thursday
  {id:'e-thu-standup', day: 3, start: 10,   end: 10.5, title: 'Team stand-up',         color: TOKENS.blue,  recurring: true},
  {id:'e-thu-hiring',  day: 3, start: 13,   end: 14,   title: 'Hiring panel',          color: TOKENS.blue},
  // Friday
  {id:'e-fri-standup', day: 4, start: 10,   end: 10.5, title: 'Team stand-up',         color: TOKENS.blue,  recurring: true},
  {id:'e-fri-board',   day: 4, start: 15,   end: 17,   title: 'Board read · Q3 deck',  color: TOKENS.rose},
  // Saturday
  {id:'e-sat-yoga',    day: 5, start: 9,    end: 10,   title: 'Yoga',                  color: TOKENS.amber, recurring: true},
  // Sunday - kept clear
];

// Daily lunch ritual. Skips Tue/Thu because Product Review (Tue 13:00) and
// Hiring Panel (Thu 13:00) already collide with the noon lunch slot - on
// those days lunch shifts to a 14:30 break (not modeled, but the slot is
// left open by the planner).
const LUNCH_BLOCKS = [
  {id:'pe-lunch-mon', day: 0, start: 12.5, end: 13.5, title: 'Lunch', project: 'Personal', color: TOKENS.amber, rationale: "Daily ritual - kept consistent across the week."},
  {id:'pe-lunch-wed', day: 2, start: 12.5, end: 13.5, title: 'Lunch', project: 'Personal', color: TOKENS.amber, rationale: "Daily ritual - kept consistent across the week."},
  {id:'pe-lunch-fri', day: 4, start: 12.5, end: 13.5, title: 'Lunch', project: 'Personal', color: TOKENS.amber, rationale: "Daily ritual - kept consistent across the week."},
];

// AI-proposed tasks. Every entry below has a matching row in tasks-screen
// (SEED_TASKS) and priority-screen (PRIORITY_SEED) where it lives in the
// `now` bucket after Auto-rank. The single exception is "Mom - call back",
// which auto-ranks to `now` but is intentionally NOT placed on the calendar
// here - the user drags it on themselves.
//
// Times are arranged so no two blocks overlap and adjacent blocks have at
// least 15 min between them. Travel chips fill the gap with `kind: 'travel'`.
const PRIORITIZED_NOW = [
  // ── Monday ─────────────────────────────────────────────────────────────
  // Dentist (5m) + car reg (15m) + vendor renewal (15m) cluster + Acme + Maya
  {id:'pe-mon-dentist', day: 0, start: 9,    end: 9.25,  title: 'Confirm dentist appointment',   project: 'Personal', color: TOKENS.amber, rationale: "5 min - overdue from last week."},
  {id:'pe-mon-carreg',  day: 0, start: 9.5,  end: 9.75,  title: 'Renew car registration',        project: 'Personal', color: TOKENS.amber, rationale: "Expires Friday. Online form, 15 min."},
  {id:'pe-mon-acme',    day: 0, start: 11,   end: 11.75, title: 'Review Acme contract redlines', project: 'Work',     color: TOKENS.blue,  rationale: "Legal needs sign-off Friday. Mornings before stand-up."},
  {id:'pe-mon-maya',    day: 0, start: 12,   end: 12.5,  title: 'Reply to Maya · hiring loop',   project: 'Work',     color: TOKENS.blue,  rationale: "20 min - clears your inbox before lunch."},
  {id:'pe-mon-vendor',  day: 0, start: 15.25,end: 15.5,  title: 'Vendor renewal · Notion',       project: 'Work',     color: TOKENS.blue,  rationale: "After 1:1 - auto-renews if missed."},
  {id:'pe-mon-flights', day: 0, start: 15.75,end: 16,    title: 'Book Lisbon offsite flights',   project: 'Personal', color: TOKENS.amber, rationale: "Quick task. Prices climb after the weekend."},
  {id:'pe-mon-screens', day: 0, start: 16.25,end: 16.75, title: 'Replace screenshots · onboarding deck', project: 'Work', color: TOKENS.blue, rationale: "30 min admin task - wedge before EOD."},

  // ── Tuesday - deck dependency chain begins ─────────────────────────────
  {id:'pe-tue-data',    day: 1, start: 9,    end: 9.75,  title: 'Pull Q3 numbers · Looker',          project: 'Work',     color: TOKENS.blue,  rationale: "Fresh-mind work. Blocks the rest of the deck chain."},
  {id:'pe-tue-int',     day: 1, start: 10.75,end: 11,    title: 'Customer interview transcripts',    project: 'Work',     color: TOKENS.blue,  rationale: "Quick follow-up after stand-up. Source material for narrative."},
  {id:'pe-tue-out',     day: 1, start: 11.25,end: 12,    title: 'Outline deck narrative',            project: 'Work',     color: TOKENS.blue,  rationale: "Before product review - heads-down block."},
  {id:'pe-tue-okrs',    day: 1, start: 14.25,end: 15.75, title: 'Draft 2026 OKRs',                   project: 'Work',     color: TOKENS.blue,  rationale: "After product review - adjacent context. 1.5h rough first pass."},
  {id:'pe-tue-q4',      day: 1, start: 16,   end: 17,    title: 'Q4 hiring plan - first draft',      project: 'Work',     color: TOKENS.blue,  rationale: "Lower-energy afternoon work - easier with hiring panel context still fresh."},

  // ── Wednesday - meetings-heavy, lighter tasks slotted around them ──────
  {id:'pe-wed-prescr',  day: 2, start: 11,   end: 11.25, title: 'Refill prescription',              project: 'Personal', color: TOKENS.amber, rationale: "Pharmacy auto-fills if you tap before noon."},
  {id:'pe-wed-401k',    day: 2, start: 11.5, end: 11.75, title: 'Action: 401k enrollment',          project: 'Personal', color: TOKENS.amber, rationale: "Deadline approaching - 15 min."},
  {id:'pe-wed-deck',    day: 2, start: 16,   end: 18,    title: 'Draft slides 3–7',                 project: 'Work',     color: TOKENS.blue,  rationale: "2h focus block after Acme sync. Biggest deck push of the week."},

  // ── Thursday - wrap deck + Mira birthday planning ──────────────────────
  {id:'pe-thu-rev',     day: 3, start: 9,    end: 9.5,   title: 'Review deck w/ Maya',              project: 'Work',     color: TOKENS.blue,  rationale: "Final pass before deck goes out. ~20 min review."},
  {id:'pe-thu-mira',    day: 3, start: 11,   end: 11.5,  title: 'Plan birthday dinner · Mira',      project: 'Social',   color: TOKENS.rose,  rationale: "Birthday is next week - start on it now."},
  {id:'pe-thu-onboard', day: 3, start: 14.25,end: 15,    title: 'Onboarding doc for new hire',      project: 'Work',     color: TOKENS.blue,  rationale: "After hiring panel - context is fresh."},
  // Travel: Office → uptown gift shop (e.g., Mira's gift) - 15 min walk.
  {id:'pe-thu-travel1', day: 3, start: 15.25,end: 15.45, title: 'Office → gift shop',               project: 'Travel',   color: TOKENS.inkMuted, kind: 'travel', rationale: "15 min walk. Avoids cab traffic in this window."},
  {id:'pe-thu-gift',    day: 3, start: 15.5, end: 15.95, title: 'Buy gift for Mira',                project: 'Social',   color: TOKENS.rose,  rationale: "Pairs with dinner planning. ~30 min browsing."},
  // Travel back to office for one more block.
  {id:'pe-thu-travel2', day: 3, start: 16,   end: 16.2,  title: 'Gift shop → office',               project: 'Travel',   color: TOKENS.inkMuted, kind: 'travel', rationale: "Walk back. Buffers next focus block."},
  {id:'pe-thu-lucien',  day: 3, start: 16.5, end: 17,    title: 'Rebook Lucien dinner',             project: 'Social',   color: TOKENS.rose,  rationale: "3rd attempt - text in your voice drafted."},

  // ── Friday - board read + 4 Charles dinner ─────────────────────────────
  {id:'pe-fri-physical',day: 4, start: 11.25,end: 11.5,  title: 'Schedule annual physical',         project: 'Personal', color: TOKENS.amber, rationale: "10 min - call before lunch."},
  {id:'pe-fri-pr',      day: 4, start: 13.75,end: 14.75, title: 'Ship the PR-review checklist',     project: 'Work',     color: TOKENS.blue,  rationale: "After lunch, before board read prep. Quiet hour."},
  // 4 Charles is in West Village - 20 min from your office.
  {id:'pe-fri-travel',  day: 4, start: 20.25,end: 20.75, title: 'Office → 4 Charles',               project: 'Travel',   color: TOKENS.inkMuted, kind: 'travel', rationale: "Subway L→A. 8:15 PM departure to land at 8:45."},

  // ── Saturday - light personal day ──────────────────────────────────────
  {id:'pe-sat-plumber', day: 5, start: 11,   end: 11.5,  title: 'Find a plumber',                   project: 'Personal', color: TOKENS.amber, rationale: "Sink's been dripping. 30 min of research."},
  {id:'pe-sat-apt',     day: 5, start: 11.75,end: 12.25, title: 'Look into apartment renewal',      project: 'Personal', color: TOKENS.amber, rationale: "Lease window opens this week."},
  {id:'pe-sat-costco',  day: 5, start: 14,   end: 14.95, title: 'Costco run',                       project: 'Personal', color: TOKENS.amber, rationale: "You haven't been in 3 weeks."},
  // Travel: Costco → dry cleaner → laptop drop → home, all in the same trip.
  {id:'pe-sat-travel',  day: 5, start: 15,   end: 15.2,  title: 'Costco → cleaners (drive-by)',     project: 'Travel',   color: TOKENS.inkMuted, kind: 'travel', rationale: "Same trip - saves a separate errand."},
  {id:'pe-sat-dry',     day: 5, start: 15.25,end: 15.45, title: 'Pick up dry cleaning',             project: 'Personal', color: TOKENS.amber, rationale: "Corner of your block on the way back."},
  {id:'pe-sat-laptop',  day: 5, start: 15.5, end: 15.95, title: 'Donate old laptop',                project: 'Personal', color: TOKENS.amber, rationale: "Drop-off near your block. Easy errand."},
  {id:'pe-sat-travel2', day: 5, start: 16,   end: 16.2,  title: 'Laptop drop → home',               project: 'Travel',   color: TOKENS.inkMuted, kind: 'travel', rationale: "Closes out the trip - 15 min walk back."},

  // Sunday is intentionally clear. "Mom - call back" auto-ranks to Now in
  // the priority matrix but the AI does NOT place it on the calendar - the
  // user drags it onto Sunday themselves.
];

const SIDE_EFFECTS = {
  energy: () => null,
  // Mom-call duration is captured during chat but the event ONLY lands on
  // the calendar when the full week is populated. We stash the answer.
  momcall: () => null,
  // Dinner - captured but only placed at populate.
  dinner: () => null,
};

const useCalendarState = () => {
  const [events, setEvents] = React.useState(SEED_EVENTS);
  const [activeEventId, setActiveEventId] = React.useState(null);
  const [showRationale, setShowRationale] = React.useState(null);

  const handleSideEffect = () => {
    // Side-effects are no-ops for the calendar - answers are passed through
    // to handleCommit('populate', { momDuration, dinnerChoice, invites }).
  };

  const withTint = (t) => ({
    ...t, kind: t.kind || 'ai', pending: true,
    soft: t.kind === 'travel'
      ? undefined
      : t.color === TOKENS.blue  ? TOKENS.blueSoft
      : t.color === TOKENS.amber ? TOKENS.amberSoft
      : t.color === TOKENS.rose  ? TOKENS.roseSoft
      : TOKENS.bgSunken,
  });

  const handleCommit = (result, ctx = {}) => {
    if (result === 'populate') {
      // Lay out the full week. Every event lands as pending - they stay
      // visually "draft" (translucent, dashed) until the user explicitly
      // commits. There is no time-based auto-flip; commit is the trigger.
      const dinner = (ctx.dinnerChoice && ctx.dinnerChoice !== 'skip') ? {
        id: 'pe-dinner', day: 4, start: 20.75, end: 22.75,
        title: 'Dinner · 4 Charles Prime Rib', project: 'Social', color: TOKENS.rose,
        rationale: "Friday 8:45 PM · table for 4 booked · invites sent.",
      } : null;

      setEvents(ev => {
        const existing = new Set(ev.map(e => e.id));
        const fresh = [
          ...PRIORITIZED_NOW,
          ...LUNCH_BLOCKS,
          ...(dinner ? [dinner] : []),
        ]
          .filter(t => !existing.has(t.id))
          .map(withTint);
        return [...ev, ...fresh];
      });
      return;
    }
    if (result === 'commit') {
      // Flip every pending AI-proposed event to its committed visual state.
      setEvents(ev => ev.map(e => e.pending ? {...e, pending: false} : e));
      return;
    }
    if (result === 'satOff') {
      // Adjust pass - Saturday becomes the off-day. Move all AI-proposed
      // Saturday tasks to Sunday, AND move the recurring 9 AM yoga seed
      // event to Sunday too (the whole point of the pushback was the user
      // not wanting to wake up early after Friday dinner; pushing yoga to
      // Sunday gives them a real lie-in on Saturday).
      // Mark every AI event pending so the user can commit the adjusted
      // version.
      setEvents(ev => {
        const moved = ev.map(e => {
          if ((e.kind === 'ai' || e.kind === 'travel') && e.day === 5) {
            return {...e, day: 6, pending: true,
              rationale: "Moved to Sunday - Saturday is your rest day after Friday's late dinner."};
          }
          if (e.id === 'e-sat-yoga') {
            // Yoga seed event hops to Sunday morning so Saturday is fully clear.
            return {...e, day: 6};
          }
          if (e.kind === 'ai') return {...e, pending: true};
          return e;
        });
        return moved;
      });
      return;
    }
  };

  const handleMoveEvent = (id, day, start) => {
    setEvents(ev => ev.map(e => {
      if (e.id !== id) return e;
      const dur = e.end - e.start;
      return {...e, day, start, end: start + dur};
    }));
  };

  const handleEventClick = (e) => {
    if (!e.id) return;
    setActiveEventId(e.id);
    if (e.rationale) setShowRationale({id: e.id, text: e.rationale, title: e.title});
    else setShowRationale(null);
  };

  return {
    events, activeEventId, showRationale,
    setShowRationale, setActiveEventId,
    handleSideEffect, handleCommit, handleMoveEvent, handleEventClick,
  };
};

const CalendarScreen = ({ calState }) => {
  const { events, activeEventId, showRationale,
          setShowRationale, setActiveEventId,
          handleMoveEvent, handleEventClick } = calState;

  return (
    <div style={{flex: 1, minWidth: 0, display: 'flex', overflow: 'hidden', position: 'relative'}}>
      <div style={{flex: 1, minWidth: 0}}>
        <CalChrome>
          <CalSidebar/>
          <WeekGrid events={events} highlightDay={-1} onMoveEvent={handleMoveEvent} onEventClick={handleEventClick} activeEventId={activeEventId}/>
        </CalChrome>
      </div>
      {showRationale && (
        <div style={{
          position: 'fixed', bottom: 24, left: 24, maxWidth: 300,
          background: TOKENS.ink, color:'#fff', padding: '10px 14px', borderRadius: 12,
          fontSize: 12, lineHeight: 1.5, boxShadow: '0 8px 30px rgba(0,0,0,.2)', zIndex: 20,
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
    </div>
  );
};

Object.assign(window, { CalendarScreen, useCalendarState });
