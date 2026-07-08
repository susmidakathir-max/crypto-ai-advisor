import React, { useMemo } from 'react';

const SYMBOLS = ['₿','Ξ','Ł','Ð','◎','✕','Ɍ','⟠','Ƀ','♦','Ӿ','₳'];

const AnimatedBackground = () => {
  const particles = useMemo(() =>
    Array.from({ length: 20 }, (_, i) => ({
      id: i,
      symbol: SYMBOLS[i % SYMBOLS.length],
      left: `${(i * 5) % 95}%`,
      duration: `${16 + (i % 6) * 4}s`,
      delay: `-${(i * 2.3) % 16}s`,
      size: `${100 + (i % 5) * 60}px`,
      opacity: 0.07 + (i % 4) * 0.04,
    })), []);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 0,
      overflow: 'hidden', pointerEvents: 'none',
    }}>
      {/* Base background */}
      <div style={{
        position: 'absolute', inset: 0,
        background: 'linear-gradient(135deg,#08001F 0%,#130035 25%,#0C0020 50%,#1A0040 75%,#08001F 100%)',
      }} />

      {/* Glowing orbs */}
      <div style={{ position:'absolute', top:'-15%', left:'10%', width:'650px', height:'650px', borderRadius:'50%',
                    background:'radial-gradient(ellipse,rgba(139,92,246,.22) 0%,transparent 70%)',
                    animation:'orbFloat1 12s ease-in-out infinite' }} />
      <div style={{ position:'absolute', top:'20%', right:'-5%', width:'550px', height:'550px', borderRadius:'50%',
                    background:'radial-gradient(ellipse,rgba(168,85,247,.18) 0%,transparent 70%)',
                    animation:'orbFloat2 15s ease-in-out infinite' }} />
      <div style={{ position:'absolute', bottom:'-10%', left:'25%', width:'600px', height:'600px', borderRadius:'50%',
                    background:'radial-gradient(ellipse,rgba(109,40,217,.16) 0%,transparent 70%)',
                    animation:'orbFloat3 13s ease-in-out infinite' }} />
      <div style={{ position:'absolute', top:'50%', left:'-5%', width:'400px', height:'400px', borderRadius:'50%',
                    background:'radial-gradient(ellipse,rgba(236,72,153,.12) 0%,transparent 70%)',
                    animation:'orbFloat2 18s ease-in-out infinite reverse' }} />

      {/* Grid */}
      <div style={{ position:'absolute', inset:0,
                    backgroundImage:`linear-gradient(rgba(139,92,246,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(139,92,246,.05) 1px,transparent 1px)`,
                    backgroundSize:'70px 70px' }} />

      {/* LARGE floating crypto symbols */}
      {particles.map(p => (
        <div key={p.id} style={{
          position: 'absolute',
          left: p.left,
          bottom: '-250px',
          fontSize: p.size,
          lineHeight: 1,
          color: `rgba(196,181,253,${p.opacity})`,
          animation: `floatUp ${p.duration} ${p.delay} linear infinite`,
          userSelect: 'none',
          textShadow: `0 0 60px rgba(139,92,246,0.35), 0 0 120px rgba(168,85,247,0.2)`,
          fontWeight: 700,
        }}>
          {p.symbol}
        </div>
      ))}

      {/* Sparkles */}
      {[...Array(16)].map((_, i) => (
        <div key={i} style={{
          position:'absolute', left:`${5+i*6}%`, top:`${8+(i%5)*18}%`,
          width: i%3===0 ? '3px':'2px', height: i%3===0 ? '3px':'2px',
          borderRadius:'50%', background:`rgba(216,180,254,${0.3+(i%4)*.15})`,
          animation:`twinkle ${2+(i%3)}s ${(i*.35)%3}s ease-in-out infinite`,
          boxShadow:'0 0 6px rgba(196,181,253,.6)',
        }} />
      ))}

      <style>{`
        @keyframes orbFloat1 {
          0%,100%{transform:translate(0,0) scale(1)}
          33%{transform:translate(50px,-40px) scale(1.06)}
          66%{transform:translate(-25px,25px) scale(.95)}
        }
        @keyframes orbFloat2 {
          0%,100%{transform:translate(0,0) scale(1)}
          50%{transform:translate(-60px,40px) scale(1.1)}
        }
        @keyframes orbFloat3 {
          0%,100%{transform:translate(0,0) scale(1)}
          40%{transform:translate(40px,-50px) scale(1.05)}
          70%{transform:translate(-35px,15px) scale(.96)}
        }
        @keyframes floatUp {
          0%  {transform:translateY(0) rotate(0deg);   opacity:0}
          6%  {opacity:1}
          94% {opacity:1}
          100%{transform:translateY(-110vh) rotate(360deg); opacity:0}
        }
        @keyframes twinkle {
          0%,100%{opacity:.15;transform:scale(1)}
          50%{opacity:1;transform:scale(2)}
        }
      `}</style>
    </div>
  );
};

export default AnimatedBackground;
