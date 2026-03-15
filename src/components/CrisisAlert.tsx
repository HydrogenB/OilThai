'use client';

import { useState } from 'react';
import clsx from 'clsx';
import type { Locale } from '@/lib/types';

interface CrisisAlertProps {
  message_th: string;
  message_en: string;
  type?: 'crisis' | 'policy' | 'warning';
  locale: Locale;
  onDismiss?: () => void;
}

/**
 * Crisis Alert Component - Sci-Fi Style
 * Displays a dismissible alert banner for important events
 */
export default function CrisisAlert({
  message_th,
  message_en,
  type = 'warning',
  locale,
  onDismiss,
}: CrisisAlertProps) {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) {
    return null;
  }

  const message = locale === 'th' ? message_th : message_en;

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  const alertStyles = {
    crisis: {
      bg: 'rgba(255,51,102,0.15)',
      border: 'rgba(255,51,102,0.4)',
      textColor: 'var(--neon-red)',
      glow: 'rgba(255,51,102,0.5)',
    },
    policy: {
      bg: 'rgba(0,240,255,0.15)',
      border: 'rgba(0,240,255,0.4)',
      textColor: 'var(--neon-blue)',
      glow: 'rgba(0,240,255,0.5)',
    },
    warning: {
      bg: 'rgba(255,140,0,0.15)',
      border: 'rgba(255,140,0,0.4)',
      textColor: 'var(--neon-orange)',
      glow: 'rgba(255,140,0,0.5)',
    },
  };

  const iconStyles = {
    crisis: '⚠',
    policy: '⬡',
    warning: '⚡',
  };

  const style = alertStyles[type];

  return (
    <div
      className="relative mb-4 overflow-hidden animate-slide-up"
      style={{
        background: `linear-gradient(135deg, ${style.bg} 0%, rgba(10,10,15,0.9) 100%)`,
        borderLeft: `3px solid ${style.textColor}`,
        borderRadius: '0 8px 8px 0',
        boxShadow: `0 0 20px ${style.glow}, inset 0 1px 0 rgba(255,255,255,0.05)`,
      }}
      role="alert"
      aria-live="polite"
    >
      {/* Animated scan line */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div 
          className="absolute w-full h-[1px]"
          style={{
            background: `linear-gradient(90deg, transparent, ${style.textColor}, transparent)`,
            animation: 'scan 3s linear infinite',
            opacity: 0.5,
          }}
        />
      </div>

      <div className="flex items-start justify-between p-3 relative z-10">
        <div className="flex items-start gap-3">
          <span 
            className="text-lg animate-pulse" 
            aria-hidden="true"
            style={{ 
              filter: `drop-shadow(0 0 8px ${style.glow})`,
            }}
          >
            {iconStyles[type]}
          </span>
          <div>
            <p 
              className="font-medium text-sm"
              style={{ 
                color: style.textColor,
                textShadow: `0 0 10px ${style.glow}`,
              }}
            >
              {message}
            </p>
            <p className="text-xs mt-1 text-[rgba(255,255,255,0.4)]">
              {locale === 'th'
                ? 'ข้อมูลนี้อาจส่งผลต่อราคาน้ำมัน'
                : 'This may affect oil prices'}
            </p>
          </div>
        </div>
        <button
          onClick={handleDismiss}
          className="text-[rgba(255,255,255,0.4)] hover:text-white transition-colors p-1"
          aria-label={locale === 'th' ? 'ปิด' : 'Dismiss'}
        >
          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
              clipRule="evenodd"
            />
          </svg>
        </button>
      </div>
    </div>
  );
}
