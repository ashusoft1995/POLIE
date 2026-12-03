/**
 * Language Switcher Component
 * Allows users to switch between English and Amharic
 * Saves preference to localStorage
 */

'use client';

import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { designSystem } from '@/lib/design-system';

interface LanguageSwitcherProps {
  position?: 'header' | 'footer' | 'sidebar';
  showLabel?: boolean;
  compact?: boolean;
}

export const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({
  position = 'header',
  showLabel = true,
  compact = false,
}) => {
  const { i18n } = useTranslation();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const handleLanguageChange = (lang: string) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('preferredLanguage', lang);
  };

  if (!mounted) {
    return null;
  }

  const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'am', name: 'አማርኛ (Amharic)', flag: '🇪🇹' },
  ];

  const currentLang = i18n.language;

  const baseStyles = {
    display: 'flex',
    gap: compact ? '8px' : '12px',
    alignItems: 'center',
    padding: compact ? '4px 8px' : '8px 12px',
    backgroundColor: designSystem.colors.neutral[100],
    borderRadius: designSystem.borderRadius.md,
    border: `1px solid ${designSystem.colors.neutral[200]}`,
  };

  const buttonStyles = (isActive: boolean) => ({
    padding: compact ? '4px 8px' : '8px 12px',
    backgroundColor: isActive 
      ? designSystem.colors.primary[500]
      : 'transparent',
    color: isActive 
      ? designSystem.colors.neutral[0]
      : designSystem.colors.neutral[700],
    border: 'none',
    borderRadius: designSystem.borderRadius.sm,
    cursor: 'pointer',
    fontWeight: isActive ? 600 : 400,
    fontSize: compact ? '12px' : '14px',
    transition: designSystem.transitions.fast,
    display: 'flex',
    alignItems: 'center',
    gap: '4px',

    '&:hover': {
      backgroundColor: isActive
        ? designSystem.colors.primary[600]
        : designSystem.colors.neutral[200],
    },
  });

  return (
    <div
      style={baseStyles as React.CSSProperties}
      className={`language-switcher language-switcher-${position}`}
      aria-label="Language selector"
    >
      {showLabel && !compact && (
        <span
          style={{
            fontSize: '12px',
            fontWeight: 500,
            color: designSystem.colors.neutral[600],
            marginRight: '4px',
          }}
        >
          Language:
        </span>
      )}

      {languages.map((lang) => (
        <button
          key={lang.code}
          onClick={() => handleLanguageChange(lang.code)}
          style={buttonStyles(currentLang === lang.code) as React.CSSProperties}
          title={lang.name}
          aria-label={`Switch to ${lang.name}`}
          aria-pressed={currentLang === lang.code}
        >
          <span>{lang.flag}</span>
          {!compact && <span>{lang.code.toUpperCase()}</span>}
        </button>
      ))}
    </div>
  );
};

export default LanguageSwitcher;

// ============================================================================
// STORYBOOK STORIES
// ============================================================================

export const LanguageSwitcherStories = {
  title: 'Components/LanguageSwitcher',
  component: LanguageSwitcher,
  tags: ['autodocs'],
};

export const Default = {
  args: {
    position: 'header',
    showLabel: true,
    compact: false,
  },
};

export const Compact = {
  args: {
    position: 'header',
    showLabel: false,
    compact: true,
  },
};

export const Footer = {
  args: {
    position: 'footer',
    showLabel: true,
    compact: false,
  },
};

export const Sidebar = {
  args: {
    position: 'sidebar',
    showLabel: true,
    compact: false,
  },
};
