import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowRight, Feather, Shield, Wind } from 'lucide-react';
import { Button } from './ui/LayoutComponents';
import { AppRoute } from '../types';

export const Landing: React.FC = () => {
  const navigate = useNavigate();

  return (
    <>
      {/* ===== HERO SECTION — full-screen video background ===== */}
      <section
        style={{
          position: 'relative',
          width: '100%',
          height: '100vh',
          minHeight: '600px',
          overflow: 'hidden',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#000',
        }}
      >
        {/* Full-bleed background video — no color overlay per spec */}
        <video
          autoPlay
          muted
          loop
          playsInline
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center center',
          }}
        >
          <source
            src="https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260228_065522_522e2295-ba22-457e-8fdb-fbcd68109c73.mp4"
            type="video/mp4"
          />
        </video>

        {/* Hero content — centered over video */}
        <div
          style={{
            position: 'relative',
            zIndex: 10,
            textAlign: 'center',
            color: '#fff',
            padding: '0 24px',
            maxWidth: '860px',
            width: '100%',
          }}
        >
          {/* Original Headline */}
          <h1
            style={{
              margin: '0 0 28px 0',
              lineHeight: 1.08,
              letterSpacing: '-0.03em',
            }}
          >
            <span
              style={{
                display: 'block',
                fontFamily: '"Playfair Display", Georgia, serif',
                fontWeight: 500,
                fontSize: 'clamp(52px, 9vw, 120px)',
                color: '#fff',
                lineHeight: 1.05,
              }}
            >
              Find clarity
            </span>
            <span
              style={{
                display: 'block',
                fontFamily: '"Playfair Display", Georgia, serif',
                fontWeight: 400,
                fontStyle: 'italic',
                fontSize: 'clamp(52px, 9vw, 120px)',
                color: 'rgba(255,255,255,0.72)',
                lineHeight: 1.05,
              }}
            >
              in the noise.
            </span>
          </h1>

          {/* Original Subtext */}
          <p
            style={{
              fontFamily: '"Inter", system-ui, sans-serif',
              fontWeight: 300,
              fontSize: 'clamp(16px, 1.6vw, 22px)',
              color: 'rgba(255,255,255,0.70)',
              margin: '0 auto 48px',
              maxWidth: '520px',
              lineHeight: 1.65,
              letterSpacing: '0',
            }}
          >
            Aura is a private sanctuary for your mind. Journal freely, analyze patterns, and recover your balance.
          </p>

          {/* Original Action Buttons */}
          <div style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '20px', flexWrap: 'wrap' }}>
            <button
              onClick={() => navigate(AppRoute.CHAT)}
              style={{
                padding: '16px 36px',
                background: '#fff',
                color: '#1a1a1a',
                borderRadius: '14px',
                border: 'none',
                cursor: 'pointer',
                fontFamily: '"Inter", system-ui, sans-serif',
                fontWeight: 600,
                fontSize: '17px',
                letterSpacing: '-0.01em',
                transition: 'opacity 0.2s ease, transform 0.2s ease',
                boxShadow: '0 8px 32px rgba(0,0,0,0.18)',
              }}
              onMouseEnter={e => { e.currentTarget.style.opacity = '0.88'; e.currentTarget.style.transform = 'translateY(-1px)'; }}
              onMouseLeave={e => { e.currentTarget.style.opacity = '1'; e.currentTarget.style.transform = 'translateY(0)'; }}
            >
              Start Journaling
            </button>

            <button
              onClick={() => navigate(AppRoute.VISION)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '16px 28px',
                background: 'rgba(255,255,255,0.10)',
                color: 'rgba(255,255,255,0.80)',
                borderRadius: '14px',
                border: '1px solid rgba(255,255,255,0.18)',
                cursor: 'pointer',
                fontFamily: '"Inter", system-ui, sans-serif',
                fontWeight: 500,
                fontSize: '17px',
                letterSpacing: '-0.01em',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                transition: 'all 0.2s ease',
              }}
              onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.16)'; e.currentTarget.style.color = '#fff'; }}
              onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.10)'; e.currentTarget.style.color = 'rgba(255,255,255,0.80)'; }}
            >
              Vision Mode
              <ArrowRight size={18} style={{ opacity: 0.6 }} />
            </button>
          </div>
        </div>

        {/* Subtle bottom depth gradient */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: '100px',
          background: 'linear-gradient(to top, rgba(0,0,0,0.12), transparent)',
          pointerEvents: 'none',
          zIndex: 5,
        }} />
      </section>
    </>
  );
};