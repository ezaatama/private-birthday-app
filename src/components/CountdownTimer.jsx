import React, { useEffect, useState } from 'react';

export const CountdownTimer = ({ targetDate }) => {
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    isCompleted: false
  });

  useEffect(() => {
    if (!targetDate) return;

    const interval = setInterval(() => {
      const difference = +new Date(targetDate) - +new Date();
      
      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isCompleted: true });
        clearInterval(interval);
        return;
      }

      setTimeLeft({
        days: Math.floor(difference / (1000 * 60 * 60 * 24)),
        hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
        minutes: Math.floor((difference / 1000 / 60) % 60),
        seconds: Math.floor((difference / 1000) % 60),
        isCompleted: false
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  if (timeLeft.isCompleted) {
    return (
      <div style={{ textAlign: 'center', margin: '24px 0' }}>
        <h2 style={{
          fontFamily: 'var(--font-serif)',
          fontSize: '2rem',
          color: 'var(--accent-cyan)',
          textShadow: '0 0 10px rgba(0, 245, 212, 0.4)',
          animation: 'pulse 2s infinite'
        }}>
          Hari Spesial Telah Tiba! 🎉
        </h2>
      </div>
    );
  }

  const items = [
    { label: 'Hari', value: timeLeft.days },
    { label: 'Jam', value: timeLeft.hours },
    { label: 'Menit', value: timeLeft.minutes },
    { label: 'Detik', value: timeLeft.seconds }
  ];

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      gap: '12px',
      margin: '32px 0'
    }}>
      {items.map((item, idx) => (
        <div key={idx} style={{
          background: 'rgba(255, 255, 255, 0.04)',
          border: '1px solid rgba(255, 255, 255, 0.08)',
          borderRadius: '16px',
          width: '75px',
          padding: '12px 0',
          textAlign: 'center',
          backdropFilter: 'blur(8px)'
        }}>
          <div style={{
            fontSize: '1.8rem',
            fontWeight: 800,
            color: idx === 0 ? 'var(--accent-pink)' : idx === 1 ? 'var(--accent-purple)' : 'var(--text-primary)'
          }}>
            {String(item.value).padStart(2, '0')}
          </div>
          <div style={{
            fontSize: '0.75rem',
            color: 'var(--text-secondary)',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            marginTop: '4px'
          }}>
            {item.label}
          </div>
        </div>
      ))}
    </div>
  );
};
