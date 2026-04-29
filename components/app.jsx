// Top-level app - left rail nav + screen content. On the calendar screen
// the rail expands to host the Horizon chat alongside the nav buttons.

function App() {
  // Always open on Tasks when entering from the welcome screen - the demo
  // is best read left-to-right (tasks → prioritize), so we don't restore
  // the last-visited screen here. We also clear the "has-synced" flag on
  // every fresh load so the prioritize screen always starts empty until
  // the user presses Sync now in this session.
  React.useMemo(() => {
    try { localStorage.removeItem('horizon-has-synced'); } catch {}
  }, []);

  const [screen, setScreen] = React.useState('tasks');
  const [showWelcome, setShowWelcome] = React.useState(true);
  // Tasks state lives at the app level so navigating between screens preserves
  // it, but a hard page reload starts fresh (no localStorage).
  const [tasks, setTasks] = React.useState([]);
  const calState = useCalendarState();
  const priState = usePriorityState();
  // Persist check-in chat history across screen switches (resets on reload).
  const [checkinState, setCheckinState] = React.useState(null);

  React.useEffect(() => {
    localStorage.setItem('horizon-screen', screen);
  }, [screen]);

  React.useEffect(() => {
    const onNav = (e) => {
      if (e.detail && e.detail.screen) setScreen(e.detail.screen);
    };
    window.addEventListener('horizon-nav', onNav);
    return () => window.removeEventListener('horizon-nav', onNav);
  }, []);

  const isCalendar = screen === 'calendar';
  const isPriority = screen === 'priority';

  // Demo gating: the calendar chat only unlocks once the user has
  // (a) imported tasks on the Tasks page and (b) prioritized at least
  // one task on the Prioritize page. Otherwise the rail shows a guard
  // panel pointing the user to the missing step.
  const tasksImported = priState.hasSynced && tasks.length > 0;
  const tasksPrioritized = priState.hasRanked;
  const calendarReady = tasksImported && tasksPrioritized;

  // Both calendar and prioritize host an extra panel inside the rail.
  // Calendar → AI check-in chat (when ready) or guard panel (when not).
  // Prioritize → unprioritized inbox.
  let railSlot = null;
  let railSlotKind = null;
  if (isCalendar) {
    if (calendarReady) {
      railSlot = (
        <CheckIn
          expanded={false}
          onCommit={calState.handleCommit}
          onSideEffect={calState.handleSideEffect}
          persistedState={checkinState}
          onPersistState={setCheckinState}
        />
      );
      railSlotKind = 'chat';
    } else {
      railSlot = (
        <CalendarGuard
          tasksImported={tasksImported}
          tasksPrioritized={tasksPrioritized}
          setScreen={setScreen}
        />
      );
      railSlotKind = 'guard';
    }
  } else if (isPriority && priState.hasSynced) {
    railSlot = <PriorityInbox priState={priState}/>;
    railSlotKind = 'inbox';
  }

  return (
    <div style={{
      width: '100vw', height: '100vh', display: 'flex',
      overflow: 'hidden', fontFamily: TOKENS.fontUI, color: TOKENS.ink,
      background: TOKENS.bg,
    }}>
      <style>{`
        @keyframes fadeUp { from { opacity: 0; transform: translateY(6px) } to { opacity: 1; transform: none } }
      `}</style>
      <Rail screen={screen} setScreen={setScreen} railSlot={railSlot} railSlotKind={railSlotKind}/>
      {screen === 'tasks'    && <TasksScreen tasks={tasks} setTasks={setTasks}/>}
      {screen === 'priority' && <PriorityScreen priState={priState}/>}
      {screen === 'rules'    && <RulesScreen/>}
      {screen === 'calendar' && <CalendarScreen calState={calState}/>}
      {showWelcome && <Welcome onEnter={() => setShowWelcome(false)}/>}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App/>);
