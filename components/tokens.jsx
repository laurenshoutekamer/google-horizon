// Design tokens + icon library for Google Horizon
// Calendar-adjacent, warm-neutral, original components.

// Cool-neutral surface family, modeled on Gmail / Google Calendar / Drive:
// near-white with a subtle bluish cast. Surfaces share a hue and shift only
// in lightness; structure comes from borders + the white content area.
const TOKENS = {
  bg:          'oklch(0.975 0.005 255)',  // shared chrome surface (rail + calendar sidebar/header)
  bgAlt:       'oklch(0.965 0.006 255)',  // slightly deeper, used for hover / sunken cards
  bgSunken:    'oklch(0.955 0.007 255)',
  line:        'oklch(0.91 0.006 255)',
  lineStrong:  'oklch(0.82 0.008 255)',
  ink:         'oklch(0.22 0.008 260)',
  inkSoft:     'oklch(0.42 0.01 260)',
  inkMuted:    'oklch(0.58 0.012 260)',
  inkFaint:    'oklch(0.75 0.01 260)',

  blue:        'oklch(0.58 0.14 250)',
  blueSoft:    'oklch(0.93 0.04 250)',
  blueTint:    'oklch(0.97 0.02 250)',
  amber:       'oklch(0.72 0.14 75)',
  amberSoft:   'oklch(0.94 0.05 75)',
  amberTint:   'oklch(0.98 0.02 75)',
  green:       'oklch(0.6 0.12 150)',
  greenSoft:   'oklch(0.94 0.04 150)',
  rose:        'oklch(0.62 0.14 20)',
  roseSoft:    'oklch(0.94 0.05 20)',
  violet:      'oklch(0.58 0.14 300)',
  violetSoft:  'oklch(0.94 0.04 300)',

  fontUI:      "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  fontSerif:   "'Roboto Serif', Georgia, serif",
  fontMono:    "'JetBrains Mono', ui-monospace, Menlo, monospace",

  radius:      10,
  radiusLg:    16,
};

const Icon = ({ name, size = 20, stroke = 1.6, style }) => {
  const paths = {
    menu:       <><path d="M4 7h16M4 12h16M4 17h16"/></>,
    search:     <><circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 4 4"/></>,
    plus:       <><path d="M12 5v14M5 12h14"/></>,
    check:      <><path d="m5 12 4 4 10-10"/></>,
    circle:     <><circle cx="12" cy="12" r="8.5"/></>,
    chat:       <><path d="M4 6h16v11H9l-5 4V6z"/></>,
    sparkle:    <><path d="M12 3v5M12 16v5M3 12h5M16 12h5M6.5 6.5l3 3M17.5 17.5l-3-3M6.5 17.5l3-3M17.5 6.5l-3 3"/></>,
    clock:      <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></>,
    arrow:      <><path d="M5 12h14M13 6l6 6-6 6"/></>,
    chevDn:     <><path d="m6 9 6 6 6-6"/></>,
    chevRt:     <><path d="m9 6 6 6-6 6"/></>,
    chevLt:     <><path d="m15 6-6 6 6 6"/></>,
    gear:       <><circle cx="12" cy="12" r="3"/><path d="M19 15a2 2 0 0 0 .4 2.2l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a2 2 0 0 0-2.2-.4 2 2 0 0 0-1.2 1.8V22a2 2 0 1 1-4 0v-.1a2 2 0 0 0-1.3-1.8 2 2 0 0 0-2.2.4l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a2 2 0 0 0 .4-2.2 2 2 0 0 0-1.8-1.3H2a2 2 0 1 1 0-4h.1a2 2 0 0 0 1.8-1.3 2 2 0 0 0-.4-2.2l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a2 2 0 0 0 2.2.4H9a2 2 0 0 0 1.3-1.8V2a2 2 0 1 1 4 0v.1a2 2 0 0 0 1.3 1.8 2 2 0 0 0 2.2-.4l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a2 2 0 0 0-.4 2.2V9a2 2 0 0 0 1.8 1.3H22a2 2 0 1 1 0 4h-.1a2 2 0 0 0-1.8 1.3z"/></>,
    inbox:      <><path d="M3 13h5l2 3h4l2-3h5M3 13 5 5h14l2 8v6H3z"/></>,
    folder:     <><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/></>,
    mic:        <><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></>,
    send:       <><path d="M4 12 20 4l-6 16-3-7-7-1z"/></>,
    expand:     <><path d="M8 3H3v5M16 3h5v5M8 21H3v-5M16 21h5v-5"/></>,
    collapse:   <><path d="M9 4v5H4M20 9h-5V4M4 15h5v5M15 20v-5h5"/></>,
    x:          <><path d="m6 6 12 12M18 6 6 18"/></>,
    trash:      <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/></>,
    dots:       <><circle cx="5" cy="12" r="1.4" fill="currentColor"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/><circle cx="19" cy="12" r="1.4" fill="currentColor"/></>,
    target:     <><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/></>,
    flag:       <><path d="M5 3v18M5 4h12l-3 4 3 4H5"/></>,
    cal:        <><rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/></>,
    book:       <><path d="M4 4h6a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4zM20 4h-6a3 3 0 0 0-3 3v13a2 2 0 0 1 2-2h7z"/></>,
    users:      <><circle cx="9" cy="8" r="3.5"/><path d="M3 20a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="3"/><path d="M15 20a5 5 0 0 1 6-4"/></>,
    refresh:    <><path d="M4 12a8 8 0 0 1 14-5.3M20 4v4h-4M20 12a8 8 0 0 1-14 5.3M4 20v-4h4"/></>,
    info:       <><circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8v.2"/></>,
    slack:      <><rect x="3" y="10" width="8" height="4" rx="2"/><rect x="13" y="10" width="8" height="4" rx="2"/><rect x="10" y="3" width="4" height="8" rx="2"/><rect x="10" y="13" width="4" height="8" rx="2"/></>,
    mail:       <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></>,
    grid:       <><rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><rect x="14" y="14" width="6" height="6" rx="1"/></>,
    pencil:     <><path d="M4 20h4L20 8l-4-4L4 16z"/></>,
    sliders:    <><path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/></>,
    list:       <><path d="M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01"/></>,
    drag:       <><circle cx="9" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="6" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="12" r="1.2" fill="currentColor" stroke="none"/><circle cx="9" cy="18" r="1.2" fill="currentColor" stroke="none"/><circle cx="15" cy="18" r="1.2" fill="currentColor" stroke="none"/></>,
    asana:      <><circle cx="12" cy="6" r="3"/><circle cx="6.5" cy="15" r="3"/><circle cx="17.5" cy="15" r="3"/></>,
    gtasks:     <><circle cx="12" cy="12" r="8.5"/><path d="m8 12 3 3 5-6"/></>,
    sparkleSm:  <><path d="M12 4v6M12 14v6M4 12h6M14 12h6"/></>,
  };
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={style}>
      {paths[name] || null}
    </svg>
  );
};

// Google brand colors
const GOOGLE_BLUE   = '#4285F4';
const GOOGLE_RED    = '#EA4335';
const GOOGLE_YELLOW = '#FBBC04';
const GOOGLE_GREEN  = '#34A853';

// Logo - a "Google sun" rising over a horizon line. The sun is a half-disc
// split into 4 quadrants of Google's brand colors; the horizon is a flat bar
// in the same red as the right quadrant. Geometric, bold flat fills, no
// strokes - modeled on Google Calendar / Drive / Photos icon language.
const HorizonLogo = ({ size = 22 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    {/* Sun: half-disc, four colored wedges. cx=12 cy=14, r=8. */}
    {/* Top-left wedge: red */}
    <path d="M4 14 A8 8 0 0 1 12 6 L12 14 Z" fill={GOOGLE_RED}/>
    {/* Top-right wedge: yellow */}
    <path d="M12 6 A8 8 0 0 1 20 14 L12 14 Z" fill={GOOGLE_YELLOW}/>
    {/* Horizon line - split: left half green, right half blue */}
    <rect x="2"  y="15.4" width="10" height="2.2" rx="1.1" fill={GOOGLE_GREEN}/>
    <rect x="12" y="15.4" width="10" height="2.2" rx="1.1" fill={GOOGLE_BLUE}/>
  </svg>
);

// Brand lockup - logo + wordmark, centered for use in panel/rail headers.
const HorizonBrand = ({ size = 22, color = TOKENS.ink, justify = 'center' }) => (
  <div style={{
    display: 'flex', alignItems: 'center', justifyContent: justify, gap: 9,
    width: justify === 'center' ? '100%' : 'auto',
  }}>
    <HorizonLogo size={size} color={color}/>
    <div style={{
      fontFamily: "'Space Grotesk', 'Inter', sans-serif",
      fontSize: Math.round(size * 0.72),
      fontWeight: 500,
      letterSpacing: '0.18em',
      textTransform: 'lowercase',
      color,
    }}>horizon</div>
  </div>
);

Object.assign(window, { TOKENS, Icon, HorizonLogo, HorizonBrand });
