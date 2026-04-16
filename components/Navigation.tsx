import React, { useState, useEffect } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { AppRoute } from '../types';
import { useTheme } from './ThemeProvider';
import { useUser, UserButton, SignInButton } from './AuthContext';

export const Navigation: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { isSignedIn, user } = useUser();
  const location = useLocation();

  const isLanding = location.pathname === AppRoute.LANDING || location.pathname === '/';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { name: 'Journal', path: AppRoute.CHAT },
    { name: 'Analysis', path: AppRoute.DASHBOARD },
    { name: 'Vision', path: AppRoute.VISION },
  ];

  return (
    <>
      <nav
        style={{
          position: 'fixed',
          top: scrolled ? '10px' : '18px',
          left: '50%',
          transform: 'translateX(-50%)',
          width: 'min(92%, 960px)',
          zIndex: 100,
          transition: 'top 0.4s ease',
        }}
      >
        {/* Glassmorphic pill */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            height: '56px',
            padding: '0 24px',
            background: isLanding
              ? 'rgba(255,255,255,0.12)'
              : 'rgba(255,255,255,0.60)',
            borderRadius: '999px',
            boxShadow: scrolled
              ? '0 8px 32px rgba(0,0,0,0.08), inset 0 1px 0 rgba(255,255,255,0.4)'
              : '0 4px 20px rgba(0,0,0,0.05), inset 0 1px 0 rgba(255,255,255,0.3)',
            border: isLanding
              ? '1px solid rgba(255,255,255,0.22)'
              : '1px solid rgba(255,255,255,0.55)',
            backdropFilter: 'blur(20px)',
            WebkitBackdropFilter: 'blur(20px)',
            transition: 'all 0.4s ease',
          }}
        >
          {/* Logo — Aura wordmark */}
          <NavLink
            to={AppRoute.LANDING}
            style={{ textDecoration: 'none', display: 'flex', alignItems: 'center' }}
          >
            <img src="/favicon.svg" alt="Aura" style={{ width: '22px', height: '22px', marginRight: '8px', opacity: 0.85 }} />
            <span style={{
              fontSize: '17px',
              fontWeight: 500,
              letterSpacing: '-0.03em',
              color: isLanding ? 'rgba(255,255,255,0.92)' : 'var(--text-main)',
              fontFamily: '"Playfair Display", Georgia, serif',
              fontStyle: 'italic',
            }}>
              Aura
            </span>
          </NavLink>

          {/* Center nav links */}
          <div className="hidden md:flex items-center gap-7">
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                style={({ isActive }) => ({
                  textDecoration: 'none',
                  fontSize: '14px',
                  fontWeight: 400,
                  letterSpacing: '0.01em',
                  fontFamily: '"Inter", system-ui, sans-serif',
                  color: isLanding
                    ? (isActive ? 'rgba(255,255,255,1)' : 'rgba(255,255,255,0.60)')
                    : (isActive ? 'var(--text-main)' : 'var(--text-sec)'),
                  transition: 'color 0.3s ease',
                })}
              >
                {item.name}
              </NavLink>
            ))}
          </div>

          {/* Right — theme + auth */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={toggleTheme}
              className="hidden md:flex"
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: isLanding ? 'rgba(255,255,255,0.65)' : 'var(--text-sec)',
                padding: '6px',
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                transition: 'color 0.3s ease',
              }}
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            </button>

            <div className="hidden md:block">
              {isSignedIn ? (
                <UserButton afterSignOutUrl="/" />
              ) : (
                <SignInButton mode="modal">
                  <button style={{
                    fontSize: '13px',
                    fontWeight: 500,
                    color: isLanding ? 'rgba(255,255,255,0.80)' : 'var(--text-sec)',
                    background: isLanding ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.04)',
                    border: isLanding ? '1px solid rgba(255,255,255,0.2)' : '1px solid rgba(0,0,0,0.08)',
                    borderRadius: '999px',
                    padding: '7px 16px',
                    cursor: 'pointer',
                    fontFamily: '"Inter", system-ui, sans-serif',
                    transition: 'all 0.3s ease',
                  }}>
                    Sign In
                  </button>
                </SignInButton>
              )}
            </div>

            {/* Mobile hamburger */}
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="md:hidden"
              style={{
                background: 'none', border: 'none', cursor: 'pointer',
                color: isLanding ? 'rgba(255,255,255,0.85)' : 'var(--text-main)',
                padding: '4px',
              }}
            >
              {isOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile drawer */}
        {isOpen && (
          <div style={{
            marginTop: '8px',
            background: 'rgba(255,255,255,0.80)',
            borderRadius: '24px',
            border: '1px solid rgba(255,255,255,0.55)',
            boxShadow: '0 8px 40px rgba(0,0,0,0.08)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '4px',
          }}>
            {navItems.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsOpen(false)}
                style={{ textDecoration: 'none', display: 'block' }}
              >
                <div style={{
                  fontSize: '17px',
                  fontWeight: 400,
                  color: 'var(--text-main)',
                  padding: '12px 8px',
                  fontFamily: '"Inter", system-ui, sans-serif',
                  borderBottom: '1px solid rgba(0,0,0,0.04)',
                }}>
                  {item.name}
                </div>
              </NavLink>
            ))}
            <div style={{ paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button
                onClick={toggleTheme}
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', gap: '8px',
                  color: 'var(--text-sec)', fontSize: '14px',
                  fontFamily: '"Inter", system-ui, sans-serif',
                }}>
                {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
                {theme === 'dark' ? 'Light mode' : 'Dark mode'}
              </button>
              {isSignedIn ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <UserButton />
                  <span style={{ fontSize: '14px', color: 'var(--text-sec)', fontFamily: '"Inter", system-ui' }}>
                    {user?.fullName}
                  </span>
                </div>
              ) : (
                <SignInButton mode="modal">
                  <button style={{
                    width: '100%', padding: '12px', borderRadius: '14px',
                    background: 'rgba(0,0,0,0.04)', border: '1px solid rgba(0,0,0,0.06)',
                    cursor: 'pointer', fontSize: '15px', fontWeight: 500,
                    color: 'var(--text-main)', fontFamily: '"Inter", system-ui, sans-serif',
                  }}>
                    Sign In
                  </button>
                </SignInButton>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Spacer — only on non-landing pages */}
      {!isLanding && <div style={{ height: '80px' }} />}
    </>
  );
};