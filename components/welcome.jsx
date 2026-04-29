// Welcome / intro screen - full-bleed, no rail. Default landing on app load.
// Click anywhere to enter the app. Cannot be navigated back to.

const Welcome = ({ onEnter }) => {
  return (
    <div
      onClick={onEnter}
      style={{
        position: 'fixed', inset: 0, zIndex: 100,
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        cursor: 'pointer', overflow: 'hidden',
        background: TOKENS.bg,
        fontFamily: TOKENS.fontUI, color: TOKENS.ink,
      }}
    >
      <style>{`
        @keyframes welcomeBlobA {
          0%   { transform: translate(-12%, -8%)  scale(1);   }
          50%  { transform: translate(8%,  6%)    scale(1.15);}
          100% { transform: translate(-12%, -8%)  scale(1);   }
        }
        @keyframes welcomeBlobB {
          0%   { transform: translate(10%, 12%)   scale(1.05);}
          50%  { transform: translate(-6%, -10%)  scale(0.95);}
          100% { transform: translate(10%, 12%)   scale(1.05);}
        }
        @keyframes welcomeBlobC {
          0%   { transform: translate(0%, 0%)     scale(1);   }
          50%  { transform: translate(-8%, 10%)   scale(1.1); }
          100% { transform: translate(0%, 0%)     scale(1);   }
        }
        @keyframes welcomeBlobD {
          0%   { transform: translate(6%, -10%)   scale(0.95);}
          50%  { transform: translate(-10%, 8%)   scale(1.1); }
          100% { transform: translate(6%, -10%)   scale(0.95);}
        }
        @keyframes welcomeFadeUp {
          from { opacity: 0; transform: translateY(10px); filter: blur(6px); }
          to   { opacity: 1; transform: translateY(0);    filter: blur(0);   }
        }
        @keyframes welcomeFadeIn {
          from { opacity: 0; }
          to   { opacity: 1; }
        }
        @keyframes welcomeLogoIn {
          from { opacity: 0; transform: scale(0.92); }
          to   { opacity: 1; transform: scale(1);    }
        }
        @keyframes welcomeHintPulse {
          0%, 100% { opacity: 0.45; }
          50%      { opacity: 0.85; }
        }
      `}</style>

      {/* Animated blurred background - drifting Google-color blobs */}
      <div aria-hidden style={{
        position: 'absolute', inset: '-15%',
        filter: 'blur(90px) saturate(1.1)',
        opacity: 0.55,
        pointerEvents: 'none',
      }}>
        <div style={{
          position: 'absolute', top: '5%', left: '8%',
          width: '46%', height: '52%', borderRadius: '50%',
          background: '#4285F4',
          animation: 'welcomeBlobA 14s ease-in-out infinite',
        }}/>
        <div style={{
          position: 'absolute', top: '12%', right: '6%',
          width: '42%', height: '48%', borderRadius: '50%',
          background: '#FBBC04',
          animation: 'welcomeBlobB 17s ease-in-out infinite',
        }}/>
        <div style={{
          position: 'absolute', bottom: '8%', left: '14%',
          width: '50%', height: '50%', borderRadius: '50%',
          background: '#34A853',
          animation: 'welcomeBlobC 19s ease-in-out infinite',
        }}/>
        <div style={{
          position: 'absolute', bottom: '6%', right: '10%',
          width: '44%', height: '50%', borderRadius: '50%',
          background: '#EA4335',
          animation: 'welcomeBlobD 16s ease-in-out infinite',
        }}/>
      </div>

      {/* Soft white veil so the blobs read as a wash, not a poster */}
      <div aria-hidden style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(180deg, rgba(255,255,255,0.55) 0%, rgba(255,255,255,0.7) 100%)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        pointerEvents: 'none',
      }}/>

      {/* Foreground content */}
      <div style={{
        position: 'relative', display: 'flex', flexDirection: 'column',
        alignItems: 'center', gap: 36, padding: 32, textAlign: 'center',
      }}>
        <div style={{
          animation: 'welcomeLogoIn 1.1s cubic-bezier(.2,.7,.3,1) both',
        }}>
          <HorizonLogo size={148}/>
        </div>

        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
          <div style={{
            fontFamily: "'Space Grotesk', 'Inter', sans-serif",
            fontSize: 11, fontWeight: 600, letterSpacing: '0.42em',
            textTransform: 'uppercase', color: TOKENS.inkMuted,
            opacity: 0,
            animation: 'welcomeFadeUp 1.2s cubic-bezier(.2,.7,.3,1) 0.4s both',
          }}>
            Welcome to
          </div>
          <h1 style={{
            margin: 0,
            display: 'flex',
            alignItems: 'baseline',
            gap: '0.42em',
            lineHeight: 1.05,
            color: TOKENS.ink,
            opacity: 0,
            animation: 'welcomeFadeUp 1.6s cubic-bezier(.2,.7,.3,1) 0.9s both',
          }}>
            <span style={{
              fontFamily: "'Space Grotesk', 'Inter', sans-serif",
              fontSize: 72,
              fontWeight: 500,
              letterSpacing: '-0.02em',
              color: TOKENS.ink,
            }}>Google</span>
            <span style={{
              fontFamily: "'Space Grotesk', 'Inter', sans-serif",
              fontSize: 72,
              fontWeight: 500,
              letterSpacing: '0.18em',
              textTransform: 'lowercase',
              color: TOKENS.ink,
              // Optical: lowercase + tracked wordmark needs left-pad equal to tracking
              // so the visual mass sits centered next to "Google".
              paddingLeft: '0.18em',
            }}>horizon</span>
          </h1>
          <div style={{
            marginTop: 6,
            fontSize: 15, color: TOKENS.inkSoft, lineHeight: 1.5,
            maxWidth: 460,
            opacity: 0,
            animation: 'welcomeFadeUp 1.8s cubic-bezier(.2,.7,.3,1) 1.7s both',
          }}>
            Your tasks, your time, organized into the day ahead.
          </div>
        </div>

        <div style={{
          marginTop: 24,
          display: 'flex', alignItems: 'center', gap: 10,
          fontSize: 12, color: TOKENS.inkMuted, letterSpacing: 0.3,
          opacity: 0,
          animation: 'welcomeFadeIn 1.2s ease-out 2.8s both, welcomeHintPulse 2.6s ease-in-out 4s infinite',
        }}>
          <span style={{
            width: 6, height: 6, borderRadius: 3, background: TOKENS.inkMuted,
          }}/>
          Click anywhere to begin
        </div>
      </div>
    </div>
  );
};

Object.assign(window, { Welcome });
