import React, { useState } from 'react';
import {
  Bell,
  Cloud,
  Globe,
  LogOut,
  Palette,
  Sparkles,
  User as UserIcon,
} from 'lucide-react';
import { GLASS_THEMES, ThemeId } from '../hooks/useTheme';
import { tr } from '../lib/i18n';
import {
  AppLanguage,
  DietPreference,
  ReminderSettings,
  UserProfile,
  WorkoutSessionRecord,
} from '../types/fitpro';
import { FitnessLevel, LEVEL_LABELS } from '../types/gym';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  profile: UserProfile;
  theme: ThemeId;
  reminders: ReminderSettings;
  sessions: WorkoutSessionRecord[];
  signedInEmail: string | null;
  onUpdateProfile: (next: UserProfile) => void;
  onSelectTheme: (theme: ThemeId) => void;
  onUpdateReminders: (next: ReminderSettings) => void;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenCoach: () => void;
}

export function ProfileView({
  profile,
  theme,
  reminders,
  sessions,
  signedInEmail,
  onUpdateProfile,
  onSelectTheme,
  onUpdateReminders,
  onSignIn,
  onSignOut,
  onOpenCoach,
}: ProfileViewProps) {
  const [savedFlag, setSavedFlag] = useState(false);

  const patch = (p: Partial<UserProfile>) => {
    onUpdateProfile({ ...profile, ...p });
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1600);
  };

  const handleToggleReminder = async () => {
    const nextEnabled = !reminders.enabled;
    if (nextEnabled && typeof Notification !== 'undefined' && Notification.permission === 'default') {
      try {
        await Notification.requestPermission();
      } catch {
        // ignore permission prompt error
      }
    }
    onUpdateReminders({ ...reminders, enabled: nextEnabled });
  };

  const handleSaveForm = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedFlag(true);
    window.setTimeout(() => setSavedFlag(false), 1600);
  };

  return (
    <div className="space-y-5">
      {/* Identity Header */}
      <section className="glass-surface flex flex-col gap-4 rounded-3xl p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <img
            src="/assets/aistudio/20261230_183423_dc65d59d.jpg"
            alt="Developer Vikash Ghanghal"
            className="h-16 w-16 rounded-2xl border border-accent/60 object-cover object-[50%_32%] [image-orientation:from-image]"
          />
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">
              {profile.name}
            </h1>
            <p className="text-xs font-semibold text-accent">
              {profile.goal} · {LEVEL_LABELS[profile.experience]}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {tr(profile.language, 'developedBy')}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onOpenCoach}
            className="glass-accent inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-4 text-xs font-bold cursor-pointer"
          >
            <Sparkles className="h-3.5 w-3.5" />
            {tr(profile.language, 'aiCoach')}
          </button>
          <PWAInstallButton />
        </div>
      </section>

      {/* Personal Stats & Preferences */}
      <form onSubmit={handleSaveForm} className="glass-surface rounded-3xl p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <UserIcon className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              {tr(profile.language, 'profileTitle')}
            </h2>
          </div>
          {savedFlag && (
            <span className="text-xs font-semibold text-accent">Saved</span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Name
            <input
              type="text"
              value={profile.name}
              onChange={(e) => patch({ name: e.target.value })}
              className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm text-slate-900 dark:text-white"
            />
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Age
            <input
              type="number"
              min="12"
              max="99"
              value={profile.age}
              onChange={(e) => patch({ age: parseInt(e.target.value, 10) || 24 })}
              className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Height (cm)
            <input
              type="number"
              min="100"
              max="240"
              value={profile.heightCm}
              onChange={(e) => patch({ heightCm: parseInt(e.target.value, 10) || 175 })}
              className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Experience Level
            <select
              value={profile.experience}
              onChange={(e) => patch({ experience: e.target.value as FitnessLevel })}
              className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm text-slate-900 dark:text-white"
            >
              <option value="beginner" className="bg-slate-900 text-white">Beginner</option>
              <option value="intermediate" className="bg-slate-900 text-white">Intermediate</option>
              <option value="pro" className="bg-slate-900 text-white">Advanced / Pro</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Fitness Goal
            <select
              value={profile.goal}
              onChange={(e) => patch({ goal: e.target.value as UserProfile['goal'] })}
              className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm text-slate-900 dark:text-white"
            >
              <option value="Muscle Gain" className="bg-slate-900 text-white">Muscle Gain</option>
              <option value="Fat Loss" className="bg-slate-900 text-white">Fat Loss</option>
              <option value="Strength" className="bg-slate-900 text-white">Strength</option>
              <option value="Stay Fit" className="bg-slate-900 text-white">Stay Fit</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Diet Preference
            <select
              value={profile.dietPreference}
              onChange={(e) => patch({ dietPreference: e.target.value as DietPreference })}
              className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm text-slate-900 dark:text-white"
            >
              <option value="veg" className="bg-slate-900 text-white">Vegetarian</option>
              <option value="nonveg" className="bg-slate-900 text-white">Non-Vegetarian</option>
            </select>
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Calorie Goal (kcal)
            <input
              type="number"
              min="1000"
              max="6000"
              value={profile.calorieGoal}
              onChange={(e) => patch({ calorieGoal: parseInt(e.target.value, 10) || 2400 })}
              className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Protein Goal (g)
            <input
              type="number"
              min="40"
              max="350"
              value={profile.proteinGoalG}
              onChange={(e) => patch({ proteinGoalG: parseInt(e.target.value, 10) || 140 })}
              className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </label>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
            Water Goal (ml)
            <input
              type="number"
              min="1000"
              max="7000"
              step="250"
              value={profile.waterGoalMl}
              onChange={(e) => patch({ waterGoalMl: parseInt(e.target.value, 10) || 3000 })}
              className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </label>
        </div>
      </form>

      {/* Language, Theme & Reminders */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <section className="glass-surface rounded-3xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Language / भाषा
            </h2>
          </div>
          <div className="flex gap-2">
            {([
              ['en', 'English'],
              ['hi', 'हिंदी (Hindi)'],
            ] as Array<[AppLanguage, string]>).map(([code, label]) => (
              <button
                key={code}
                type="button"
                onClick={() => patch({ language: code })}
                className={`min-h-[42px] flex-1 rounded-xl text-xs font-bold cursor-pointer ${
                  profile.language === code
                    ? 'glass-accent'
                    : 'glass-surface text-slate-700 dark:text-slate-200'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-2">
            <Palette className="h-4 w-4 text-accent" />
            <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
              Theme
            </h2>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            {GLASS_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onSelectTheme(t.id)}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold cursor-pointer ${
                  theme === t.id
                    ? 'glass-accent-soft border-accent text-accent'
                    : 'border-white/10 text-slate-700 dark:text-slate-200'
                }`}
              >
                <span
                  className="h-4 w-4 shrink-0 rounded-full border border-white/40"
                  style={{ background: t.swatch }}
                />
                <span className="truncate">{t.label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="glass-surface rounded-3xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-accent" />
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Workout Reminders
              </h2>
            </div>
            <button
              type="button"
              onClick={handleToggleReminder}
              className={`min-h-[34px] rounded-xl px-3 text-xs font-bold cursor-pointer ${
                reminders.enabled
                  ? 'glass-accent'
                  : 'glass-surface text-slate-400'
              }`}
            >
              {reminders.enabled ? 'ON' : 'OFF'}
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <label className="block text-xs text-slate-500 dark:text-slate-400">
              Daily Time
              <input
                type="time"
                value={reminders.time}
                onChange={(e) => onUpdateReminders({ ...reminders, time: e.target.value })}
                className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-sm text-slate-900 dark:text-white"
              />
            </label>
            <label className="block text-xs text-slate-500 dark:text-slate-400">
              Message
              <input
                type="text"
                value={reminders.label}
                onChange={(e) => onUpdateReminders({ ...reminders, label: e.target.value })}
                className="glass-input mt-1 h-10 w-full rounded-xl px-3 text-xs text-slate-900 dark:text-white"
              />
            </label>
          </div>

          <div className="border-t border-white/10 pt-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-slate-900 dark:text-white">
                  Cloud Account Sync
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {signedInEmail || 'Guest mode — saved offline on device'}
                </p>
              </div>
              {signedInEmail ? (
                <button
                  type="button"
                  onClick={onSignOut}
                  className="glass-surface inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-slate-800 dark:text-white cursor-pointer"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  Sign Out
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onSignIn}
                  className="glass-accent inline-flex min-h-[38px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold cursor-pointer"
                >
                  <Cloud className="h-3.5 w-3.5" />
                  Sign In
                </button>
              )}
            </div>
            <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
              {sessions.length} live sessions saved · Offline PWA ready
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
