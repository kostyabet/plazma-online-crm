import { useTranslation } from 'react-i18next';
import { useTheme } from '@/shared/theme/ThemeProvider';
import { THEME_MODES, type ThemeMode } from '@/shared/theme/theme';
import { MonitorIcon, MoonIcon, SegmentedControl, SunIcon, type SegmentOption } from '@/shared/ui';

const ICONS: Record<ThemeMode, typeof SunIcon> = {
  system: MonitorIcon,
  light: SunIcon,
  dark: MoonIcon,
};

const LABEL_KEY: Record<ThemeMode, string> = {
  system: 'header.themeSystem',
  light: 'header.themeLight',
  dark: 'header.themeDark',
};

export function ThemeToggle() {
  const { mode, setMode } = useTheme();
  const { t } = useTranslation();

  const options: SegmentOption<ThemeMode>[] = THEME_MODES.map((m) => {
    const Icon = ICONS[m];
    return { value: m, label: t(LABEL_KEY[m]), content: <Icon width={16} height={16} /> };
  });

  return (
    <SegmentedControl
      ariaLabel={t('header.theme')}
      options={options}
      value={mode}
      onChange={setMode}
      itemClassName="w-9"
    />
  );
}
