import { useEffect, useState } from 'react';
import {
  Check,
  Laptop,
  Monitor,
  Moon,
  Palette,
  UserRound,
} from 'lucide-react';
import Card from '../../components/common/Card.jsx';
import Input from '../../components/common/Input.jsx';
import Button from '../../components/common/Button.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';

const THEME_STORAGE_KEY = 'cw_theme';
const COLOR_THEME_STORAGE_KEY = 'cw_color_theme';
const DENSITY_STORAGE_KEY = 'cw_density';
const themes = [
  { id: 'light', label: 'Light', description: 'A bright, clear workspace.', Icon: Monitor },
  { id: 'dark', label: 'Dark', description: 'Easy on the eyes in low light.', Icon: Moon },
  { id: 'system', label: 'System', description: 'Match your device settings.', Icon: Laptop },
];
const colorThemes = [
  { id: 'classic', label: 'Classic', description: 'Navy and amber' },
  { id: 'violet', label: 'Violet', description: 'Purple and gold' },
  { id: 'forest', label: 'Forest', description: 'Green and mint' },
  { id: 'rose', label: 'Rose', description: 'Berry and coral' },
];

function readPreference(key, fallback, allowedValues) {
  try {
    const stored = localStorage.getItem(key);
    return allowedValues.includes(stored) ? stored : fallback;
  } catch {
    return fallback;
  }
}

function getEffectiveTheme(theme) {
  if (theme !== 'system') return theme;
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function Settings() {
  const { user, updateUser } = useAuth();
  const toast = useToast();
  const [name, setName] = useState(user?.name || '');
  const [theme, setTheme] = useState(() => readPreference(THEME_STORAGE_KEY, 'light', ['light', 'dark', 'system']));
  const [colorTheme, setColorTheme] = useState(() =>
    readPreference(COLOR_THEME_STORAGE_KEY, 'classic', colorThemes.map(({ id }) => id))
  );
  const [density, setDensity] = useState(() =>
    readPreference(DENSITY_STORAGE_KEY, 'comfortable', ['comfortable', 'compact'])
  );

  useEffect(() => {
    const root = document.documentElement;
    const applyTheme = () => {
      root.dataset.theme = getEffectiveTheme(theme);
    };

    applyTheme();
    if (theme !== 'system') return undefined;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    mediaQuery.addEventListener('change', applyTheme);
    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.colorTheme = colorTheme;
  }, [colorTheme]);

  useEffect(() => {
    document.documentElement.dataset.density = density;
  }, [density]);

  const saveProfile = (event) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      toast.error('Enter a display name before saving.');
      return;
    }

    try {
      updateUser({ name: trimmedName });
      setName(trimmedName);
      toast.success('Profile saved on this device.');
    } catch (error) {
      toast.error(error.message || 'Could not save your profile.');
    }
  };

  const chooseTheme = (nextTheme) => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
      setTheme(nextTheme);
    } catch (error) {
      toast.error(error.message || 'Could not save your theme preference.');
    }
  };
  const chooseColorTheme = (nextColorTheme) => {
    try {
      localStorage.setItem(COLOR_THEME_STORAGE_KEY, nextColorTheme);
      setColorTheme(nextColorTheme);
    } catch (error) {
      toast.error(error.message || 'Could not save your color theme preference.');
    }
  };
  const chooseDensity = (nextDensity) => {
    try {
      localStorage.setItem(DENSITY_STORAGE_KEY, nextDensity);
      setDensity(nextDensity);
    } catch (error) {
      toast.error(error.message || 'Could not save your display preference.');
    } 
  };
  return (
    <div className="settings-page">
      <div className="page-head settings-heading">
        <div>
          <h1>Settings</h1>
          <p className="page-sub">Personalize your workspace and manage your admin profile.</p>
        </div>
      </div>

      <div className="settings-grid">
        <Card title="Admin profile" action={<span className="settings-card-icon"><UserRound size={18} /></span>}>
          <p className="settings-card-subtitle">Your name appears in the admin header.</p>
          <form className="settings-profile-form" onSubmit={saveProfile}>
            <Input
              id="settings-name"
              label="Display name"
              autoComplete="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
            <Input
              id="settings-email"
              label="Account email"
              type="email"
              value={user?.email || ''}
              readOnly
              aria-describedby="settings-email-note"
            />
            <p className="settings-field-note" id="settings-email-note">
              Email changes are managed by your account administrator.
            </p>
            <Button type="submit" className="settings-save">Save profile</Button>
          </form>
          <p className="settings-local-note">Your display name is saved in this browser and does not change your server account.</p>
        </Card>

        <Card title="Appearance" action={<span className="settings-card-icon"><Palette size={18} /></span>}>
          <p className="settings-card-subtitle">Choose how the admin workspace looks on this device.</p>
          <div className="theme-options" role="group" aria-label="Display mode">
            {themes.map(({ id, label, description, Icon }) => (
              <button
                key={id}
                type="button"
                className={`theme-option${theme === id ? ' selected' : ''}`}
                aria-pressed={theme === id}
                onClick={() => chooseTheme(id)}
              >
                <span className="theme-option-icon"><Icon size={19} /></span>
                <span className="theme-option-copy">
                  <strong>{label}</strong>
                  <span>{description}</span>
                </span>
                <span className="theme-option-check" aria-hidden="true">
                  {theme === id && <Check size={15} />}
                </span>
              </button>
            ))}
          </div>
          <h3 className="color-theme-heading">Color palette</h3>
          <div className="color-theme-options" role="group" aria-label="Color palette">
            {colorThemes.map(({ id, label, description }) => (
              <button
                key={id}
                type="button"
                className={`color-theme-option${colorTheme === id ? ' selected' : ''}`}
                aria-pressed={colorTheme === id}
                onClick={() => chooseColorTheme(id)}
              >
                <span className="color-theme-swatch" data-color-palette={id} aria-hidden="true" />
                <span className="theme-option-copy">
                  <strong>{label}</strong>
                  <span>{description}</span>
                </span>
                <span className="theme-option-check" aria-hidden="true">
                  {colorTheme === id && <Check size={15} />}
                </span>
              </button>
            ))}
          </div>
        </Card>

        <Card title="Display density">
          <p className="settings-card-subtitle">Adjust spacing across admin tables and panels.</p>
          <div className="density-options" role="group" aria-label="Display density">
            {[
              { id: 'comfortable', label: 'Comfortable', description: 'More breathing room' },
              { id: 'compact', label: 'Compact', description: 'See more at once' },
            ].map((option) => (
              <button
                key={option.id}
                type="button"
                className={`density-option${density === option.id ? ' selected' : ''}`}
                aria-pressed={density === option.id}
                onClick={() => chooseDensity(option.id)}
              >
                <span className="density-radio" aria-hidden="true" />
                <span>
                  <strong>{option.label}</strong>
                  <small>{option.description}</small>
                </span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
