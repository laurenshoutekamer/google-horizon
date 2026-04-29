// Rules screen - pre-populated rules + natural-language quick-add with category selection.

// Category definitions - each category owns ONE icon + color, applied consistently
// to every rule in that category. This keeps the list visually scannable.
const DEFAULT_CATEGORIES = [
  { id: 'work',     label: 'Work',     icon: 'cal',    color: TOKENS.blue   },
  { id: 'social',   label: 'Social',   icon: 'users',  color: TOKENS.green  },
  { id: 'personal', label: 'Personal', icon: 'clock',  color: TOKENS.amber  },
];

// Palette + icon set offered when creating a new category.
const CATEGORY_COLORS = [
  TOKENS.blue, TOKENS.green, TOKENS.amber,
  TOKENS.rose, TOKENS.violet, TOKENS.ink,
];
const CATEGORY_ICONS = [
  'cal', 'users', 'clock', 'target', 'flag', 'sparkle',
  'book', 'folder', 'inbox', 'refresh', 'check', 'mail',
];

const SEED_RULES = [
  { id: 'r1', text: "No meetings before 10 AM",                            categoryId: 'work',     on: true  },
  { id: 'r2', text: "Hold Friday afternoons for deep work",                categoryId: 'work',     on: true  },
  { id: 'r3', text: "Lunch 12\u201312:45, daily",                          categoryId: 'personal', on: true  },
  { id: 'r4', text: "Schedule strategic work in the morning",              categoryId: 'work',     on: true  },
  { id: 'r5', text: "Personal tasks after 6 PM only",                      categoryId: 'personal', on: true  },
  { id: 'r6', text: "Don\u2019t schedule on weekends unless I confirm",    categoryId: 'personal', on: true  },
  { id: 'r7', text: "Buffer 15 min after every external meeting",          categoryId: 'social',   on: false },
  { id: 'r8', text: "Dinner with family on Sundays",                       categoryId: 'social',   on: true  },
];

const RuleRow = ({ rule, categories, onToggle, onDelete }) => {
  const cat = categories.find(c => c.id === rule.categoryId) || categories[0];
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 14,
      padding: '14px 24px', borderBottom: `1px solid ${TOKENS.line}`,
      transition: 'background .12s',
    }}
    onMouseEnter={e => e.currentTarget.style.background = TOKENS.bgSunken}
    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      <div style={{
        width: 30, height: 30, borderRadius: 8, flexShrink: 0,
        background: `oklch(from ${cat.color} 0.96 calc(c * 0.25) h)`, color: cat.color,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
        <Icon name={cat.icon} size={15} stroke={2}/>
      </div>
      <div style={{flex: 1, minWidth: 0}}>
        <div style={{
          fontSize: 14, color: rule.on ? TOKENS.ink : TOKENS.inkMuted,
          fontWeight: 500, lineHeight: 1.35, letterSpacing: -0.1,
        }}>{rule.text}</div>
        <div style={{fontSize: 11, color: TOKENS.inkMuted, marginTop: 3, letterSpacing: 0.3}}>
          {cat.label}
        </div>
      </div>
      {/* Toggle */}
      <button onClick={() => onToggle(rule.id)} style={{
        border: 'none', background: 'transparent', cursor: 'pointer', padding: 0,
      }}>
        <div style={{
          width: 36, height: 20, borderRadius: 10,
          background: rule.on ? TOKENS.ink : TOKENS.lineStrong,
          position: 'relative', transition: 'background .2s',
        }}>
          <div style={{
            position: 'absolute', top: 2, left: rule.on ? 18 : 2,
            width: 16, height: 16, borderRadius: 8, background: '#fff',
            boxShadow: '0 1px 2px rgba(0,0,0,.2)', transition: 'left .2s',
          }}/>
        </div>
      </button>
      <button onClick={() => onDelete(rule.id)} style={{
        border: 'none', background: 'transparent', cursor: 'pointer',
        color: TOKENS.inkFaint, padding: 6, borderRadius: 6,
      }}
      onMouseEnter={e => e.currentTarget.style.color = TOKENS.rose}
      onMouseLeave={e => e.currentTarget.style.color = TOKENS.inkFaint}
      ><Icon name="x" size={14}/></button>
    </div>
  );
};

// Category chip - used in the picker row inside the input card.
const CategoryChip = ({ cat, active, onClick }) => (
  <button onClick={onClick} style={{
    display: 'inline-flex', alignItems: 'center', gap: 6,
    padding: '6px 10px 6px 8px',
    border: `1px solid ${active ? cat.color : TOKENS.line}`,
    background: active ? `oklch(from ${cat.color} 0.97 calc(c * 0.2) h)` : '#fff',
    color: active ? cat.color : TOKENS.inkSoft,
    borderRadius: 999, cursor: 'pointer', fontFamily: 'inherit',
    fontSize: 12, fontWeight: 500, letterSpacing: -0.05,
    transition: 'all .12s',
  }}>
    <Icon name={cat.icon} size={13} stroke={2}/>
    {cat.label}
  </button>
);

const RulesScreen = () => {
  const [categories, setCategories] = React.useState(DEFAULT_CATEGORIES);
  const [rules, setRules] = React.useState(SEED_RULES);
  const [draft, setDraft] = React.useState('');
  const [pending, setPending] = React.useState(false);
  const [categoryId, setCategoryId] = React.useState('work');
  const [creatingCat, setCreatingCat] = React.useState(false);
  const inputRef = React.useRef(null);

  const addCategory = (cat) => {
    const id = cat.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 24)
      + '-' + Math.random().toString(36).slice(2, 5);
    const newCat = { ...cat, id };
    setCategories(cs => [...cs, newCat]);
    setCategoryId(id);
    setCreatingCat(false);
  };

  const submit = () => {
    const text = draft.trim();
    if (!text) return;
    setPending(true);
    setTimeout(() => {
      const newRule = {
        id: 'r' + Math.random().toString(36).slice(2, 8),
        text,
        categoryId,
        on: true,
      };
      setRules(rs => [newRule, ...rs]);
      setDraft('');
      setPending(false);
      inputRef.current?.focus();
    }, 600);
  };

  const onKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
  };

  const toggle = (id) => setRules(rs => rs.map(r => r.id === id ? {...r, on: !r.on} : r));
  const remove = (id) => setRules(rs => rs.filter(r => r.id !== id));

  return (
    <Page title="Rules">
      <div style={{padding: '24px 48px 12px'}}>
        {/* NL input card */}
        <div style={{
          background: '#fff', border: `1.5px solid ${pending ? TOKENS.blue : TOKENS.lineStrong}`,
          borderRadius: 16,
          transition: 'border-color .2s, box-shadow .2s',
          boxShadow: pending ? `0 0 0 4px oklch(from ${TOKENS.blue} l c h / 0.12)` : 'none',
          overflow: 'hidden',
        }}>
          {/* Input row */}
          <div style={{
            padding: '14px 16px',
            display: 'flex', alignItems: 'center', gap: 12,
          }}>
            <div style={{color: TOKENS.blue, flexShrink: 0}}>
              <Icon name="sparkle" size={18} stroke={2}/>
            </div>
            <input
              ref={inputRef}
              value={draft}
              onChange={e => setDraft(e.target.value)}
              onKeyDown={onKey}
              placeholder={"Add a rule in your own words \u2014 e.g. \u201cBlock Wednesday mornings for writing\u201d"}
              disabled={pending}
              style={{
                flex: 1, border: 'none', outline: 'none', background: 'transparent',
                fontFamily: 'inherit', fontSize: 14, color: TOKENS.ink, letterSpacing: -0.1,
              }}
            />
            <button
              onClick={submit}
              disabled={!draft.trim() || pending}
              style={{
                border: 'none',
                background: draft.trim() && !pending ? TOKENS.ink : TOKENS.lineStrong,
                color: '#fff', padding: '8px 14px', borderRadius: 12, fontSize: 12.5,
                fontWeight: 600, fontFamily: 'inherit',
                cursor: draft.trim() && !pending ? 'pointer' : 'not-allowed',
                display: 'flex', alignItems: 'center', gap: 5,
              }}
            >
              {pending ? 'Adding\u2026' : <>Add <kbd style={{
                fontSize: 10, color: '#fff', opacity: 0.7,
                border: '1px solid rgba(255,255,255,.25)', padding: '0 4px', borderRadius: 3,
              }}>{'\u23CE'}</kbd></>}
            </button>
          </div>

          {/* Category picker row */}
          <div style={{
            borderTop: `1px solid ${TOKENS.line}`,
            padding: '10px 16px',
            display: 'flex', alignItems: 'center', gap: 10,
            background: TOKENS.bgSunken,
          }}>
            <div style={{
              fontSize: 10.5, color: TOKENS.inkMuted, fontWeight: 600,
              letterSpacing: 0.6, textTransform: 'uppercase', flexShrink: 0,
            }}>
              Category
            </div>
            <div style={{display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center'}}>
              {categories.map(c => (
                <CategoryChip
                  key={c.id}
                  cat={c}
                  active={categoryId === c.id}
                  onClick={() => setCategoryId(c.id)}
                />
              ))}
              <button onClick={() => setCreatingCat(true)} style={{
                display: 'inline-flex', alignItems: 'center', gap: 5,
                padding: '6px 10px 6px 8px',
                border: `1px dashed ${TOKENS.lineStrong}`,
                background: 'transparent',
                color: TOKENS.inkSoft,
                borderRadius: 999, cursor: 'pointer', fontFamily: 'inherit',
                fontSize: 12, fontWeight: 500, letterSpacing: -0.05,
                transition: 'all .12s',
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = TOKENS.ink; e.currentTarget.style.color = TOKENS.ink; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = TOKENS.lineStrong; e.currentTarget.style.color = TOKENS.inkSoft; }}
              >
                <Icon name="plus" size={13} stroke={2}/>
                New category
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Rule list */}
      <div style={{padding: '24px 0 48px'}}>
        <div style={{padding: '10px 48px', display: 'flex', alignItems: 'baseline', gap: 12}}>
          <div style={{fontSize: 10.5, color: TOKENS.inkMuted, fontWeight: 600, letterSpacing: 0.6, textTransform: 'uppercase'}}>
            Your rules · {rules.filter(r => r.on).length} active
          </div>
          <div style={{flex: 1, height: 1, background: TOKENS.line}}/>
        </div>
        <div>
          {rules.map(r => <RuleRow key={r.id} rule={r} categories={categories} onToggle={toggle} onDelete={remove}/>)}
        </div>
      </div>

      {creatingCat && (
        <NewCategoryModal
          onCancel={() => setCreatingCat(false)}
          onCreate={addCategory}
          existing={categories}
        />
      )}
    </Page>
  );
};

// Modal for creating a new category - name, icon, color.
const NewCategoryModal = ({ onCancel, onCreate, existing }) => {
  const [label, setLabel] = React.useState('');
  const [icon, setIcon] = React.useState(CATEGORY_ICONS[0]);
  const [color, setColor] = React.useState(CATEGORY_COLORS[0]);
  const inputRef = React.useRef(null);

  React.useEffect(() => { inputRef.current?.focus(); }, []);

  const trimmed = label.trim();
  const dupe = existing.some(c => c.label.toLowerCase() === trimmed.toLowerCase());
  const valid = trimmed.length > 0 && !dupe;

  const submit = () => { if (valid) onCreate({ label: trimmed, icon, color }); };

  return (
    <div
      onClick={onCancel}
      style={{
        position: 'fixed', inset: 0, background: 'oklch(0.22 0.008 260 / 0.35)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 50, padding: 24,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: 16, width: 'min(440px, 100%)',
          boxShadow: '0 20px 60px -10px rgba(20,30,60,.25), 0 0 0 1px ' + TOKENS.line,
          overflow: 'hidden',
        }}
      >
        {/* Header */}
        <div style={{padding: '18px 20px 14px', display: 'flex', alignItems: 'center', gap: 12}}>
          <div style={{
            width: 36, height: 36, borderRadius: 10, flexShrink: 0,
            background: `oklch(from ${color} 0.96 calc(c * 0.25) h)`, color: color,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <Icon name={icon} size={18} stroke={2}/>
          </div>
          <div style={{flex: 1, minWidth: 0}}>
            <div style={{fontSize: 15, fontWeight: 600, color: TOKENS.ink, letterSpacing: -0.15}}>
              New category
            </div>
            <div style={{fontSize: 12, color: TOKENS.inkMuted, marginTop: 2}}>
              Group rules by what they’re for.
            </div>
          </div>
          <button onClick={onCancel} style={{
            border: 'none', background: 'transparent', cursor: 'pointer',
            color: TOKENS.inkFaint, padding: 6, borderRadius: 6,
          }}><Icon name="x" size={16}/></button>
        </div>

        {/* Name */}
        <div style={{padding: '4px 20px 16px'}}>
          <label style={{
            fontSize: 10.5, color: TOKENS.inkMuted, fontWeight: 600,
            letterSpacing: 0.6, textTransform: 'uppercase',
            display: 'block', marginBottom: 6,
          }}>Name</label>
          <input
            ref={inputRef}
            value={label}
            onChange={e => setLabel(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); submit(); } }}
            placeholder="e.g. Family, Health, Travel"
            maxLength={24}
            style={{
              width: '100%', border: `1px solid ${TOKENS.lineStrong}`,
              borderRadius: 10, padding: '10px 12px',
              fontFamily: 'inherit', fontSize: 14, color: TOKENS.ink,
              outline: 'none', letterSpacing: -0.1,
            }}
          />
          {dupe && (
            <div style={{fontSize: 11.5, color: TOKENS.rose, marginTop: 6}}>
              A category with that name already exists.
            </div>
          )}
        </div>

        {/* Icon */}
        <div style={{padding: '4px 20px 16px'}}>
          <label style={{
            fontSize: 10.5, color: TOKENS.inkMuted, fontWeight: 600,
            letterSpacing: 0.6, textTransform: 'uppercase',
            display: 'block', marginBottom: 8,
          }}>Icon</label>
          <div style={{display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 6}}>
            {CATEGORY_ICONS.map(name => (
              <button key={name} onClick={() => setIcon(name)} style={{
                aspectRatio: '1', border: `1px solid ${icon === name ? color : TOKENS.line}`,
                background: icon === name ? `oklch(from ${color} 0.97 calc(c * 0.2) h)` : '#fff',
                color: icon === name ? color : TOKENS.inkSoft,
                borderRadius: 8, cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                transition: 'all .12s',
              }}>
                <Icon name={name} size={15} stroke={2}/>
              </button>
            ))}
          </div>
        </div>

        {/* Color */}
        <div style={{padding: '4px 20px 20px'}}>
          <label style={{
            fontSize: 10.5, color: TOKENS.inkMuted, fontWeight: 600,
            letterSpacing: 0.6, textTransform: 'uppercase',
            display: 'block', marginBottom: 8,
          }}>Color</label>
          <div style={{display: 'flex', gap: 8}}>
            {CATEGORY_COLORS.map(c => (
              <button key={c} onClick={() => setColor(c)} style={{
                width: 28, height: 28, borderRadius: 999, cursor: 'pointer',
                background: c, border: 'none',
                boxShadow: color === c
                  ? `0 0 0 2px #fff, 0 0 0 4px ${c}`
                  : 'none',
                transition: 'box-shadow .12s',
              }}/>
            ))}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '14px 20px', borderTop: `1px solid ${TOKENS.line}`,
          display: 'flex', justifyContent: 'flex-end', gap: 8,
          background: TOKENS.bgSunken,
        }}>
          <button onClick={onCancel} style={{
            border: `1px solid ${TOKENS.lineStrong}`, background: '#fff',
            color: TOKENS.inkSoft, padding: '8px 14px', borderRadius: 10,
            fontSize: 12.5, fontWeight: 600, fontFamily: 'inherit', cursor: 'pointer',
          }}>Cancel</button>
          <button onClick={submit} disabled={!valid} style={{
            border: 'none',
            background: valid ? TOKENS.ink : TOKENS.lineStrong,
            color: '#fff', padding: '8px 14px', borderRadius: 10,
            fontSize: 12.5, fontWeight: 600, fontFamily: 'inherit',
            cursor: valid ? 'pointer' : 'not-allowed',
          }}>Create category</button>
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { RulesScreen });
