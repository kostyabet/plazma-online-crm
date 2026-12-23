import { useTranslation } from 'react-i18next';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { THEME_MODES, type ThemeMode } from '@/shared/theme/theme';
import { IconButton, MonitorIcon, MoonIcon, SunIcon } from '@/shared/ui';

const ICONS: Record<ThemeMode, typeof SunIcon> = {
  system: MonitorIcon,
  light: SunIcon,
  dark: MoonIcon,
};

export function ThemeToggle() {
  const { mode, setMode } = useTheme();
  const { t } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t('header.theme')}
      className="inline-flex items-center gap-0.5 rounded-full border border-border bg-surface p-0.5"
    >
      {THEME_MODES.map((m) => {
        const Icon = ICONS[m];
        return (
          <IconButton
            key={m}
            label={t(
              m === 'system'
                ? 'header.themeSystem'
                : m === 'light'
                  ? 'header.themeLight'
                  : 'header.themeDark',
            )}
            active={mode === m}
            onClick={() => setMode(m)}
          >
            <Icon width={16} height={16} />
          </IconButton>
        );
      })}
    </div>
  );
}
