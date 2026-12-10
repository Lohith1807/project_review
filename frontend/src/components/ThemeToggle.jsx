import React from 'react';
import { motion } from 'framer-motion';
import { Moon, Sun } from 'lucide-react';
import useTheme from '../hooks/useTheme';

const ThemeToggle = ({ floating = false }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === 'dark';

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
      onClick={toggleTheme}
      className={`theme-switch ${isDark ? 'is-dark' : ''} ${floating ? 'theme-toggle-floating' : ''}`}
    >
      <motion.span
        className="theme-switch-knob"
        animate={{ x: isDark ? 24 : 0 }}
        transition={{ type: 'spring', stiffness: 480, damping: 30 }}
      />

      <motion.span
        className={`theme-switch-icon ${!isDark ? 'is-active' : ''}`}
        animate={{
          scale: isDark ? 0.78 : 1,
          rotate: isDark ? -30 : 0,
          opacity: isDark ? 0.65 : 1
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      >
        <Sun size={11} strokeWidth={2.4} />
      </motion.span>

      <motion.span
        className={`theme-switch-icon ${isDark ? 'is-active' : ''}`}
        animate={{
          scale: isDark ? 1 : 0.8,
          rotate: isDark ? 0 : 15,
          opacity: isDark ? 1 : 0.65
        }}
        transition={{ type: 'spring', stiffness: 360, damping: 24 }}
      >
        <Moon size={10} strokeWidth={2.4} />
      </motion.span>
    </button>
  );
};

export default ThemeToggle;
