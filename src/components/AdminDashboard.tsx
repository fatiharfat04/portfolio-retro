import { useCallback, useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  Download,
  Eye,
  EyeOff,
  Inbox,
  Lock,
  LogOut,
  Plus,
  RotateCcw,
  Save,
  ServerOff,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  BlueprintType,
  CertificateItem,
  ContactMessage,
  PortfolioData,
  ProjectCategory,
  ProjectItem,
  ProjectStatus,
  SkillCategory,
  SkillItem,
  SocialLink,
  TimelineEntry,
} from '../types/portfolio';

interface AdminDashboardProps {
  portfolio: PortfolioData;
  onPortfolioUpdated: (next: PortfolioData) => void;
  onExitAdmin: () => void;
}

type AdminTab =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'timeline'
  | 'certificates'
  | 'socials'
  | 'inbox';

const SKILL_CATEGORIES: SkillCategory[] = [
  'Programming Languages',
  'Frontend Development',
  'Backend Development',
  'Database',
  'Tools & Technologies',
  'DevOps & Infrastructure',
];

const SKILL_ICONS = [
  'Code2',
  'Terminal',
  'Cpu',
  'Binary',
  'Layout',
  'Palette',
  'Sparkles',
  'Server',
  'Network',
  'Database',
  'HardDrive',
  'GitBranch',
  'Grid',
  'Container',
  'ShieldCheck',
  'Wrench',
];

const PROJECT_CATEGORIES: ProjectCategory[] = [
  'Web Development',
  'Frontend',
  'Backend',
  'Full Stack',
  'UI/UX',
  'Experimental Projects',
  'Other',
];

const PROJECT_STATUSES: ProjectStatus[] = ['COMPLETED', 'ACTIVE', 'PROTOTYPE', 'ARCHIVED'];
const BLUEPRINTS: BlueprintType[] = ['terminal', 'grid', 'pipeline', 'telemetry', 'shader'];

function cloneData<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function AdminDashboard({
  portfolio,
  onPortfolioUpdated,
  onExitAdmin,
}: AdminDashboardProps) {
  const [authStatus, setAuthStatus] = useState<
    'loading' | 'unclaimed' | 'locked' | 'unlocked' | 'offline'
  >('loading');
  const [authMode, setAuthMode] = useState<'env' | 'claimed' | 'unclaimed'>('unclaimed');
  const [adminToken, setAdminToken] = useState<string>('');
  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmInput, setConfirmInput] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [staticDraftMode, setStaticDraftMode] = useState(false);

  const [tab, setTab] = useState<AdminTab>('overview');
  const [draft, setDraft] = useState<PortfolioData>(() => cloneData(portfolio));
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loadingMessages, setLoadingMessages] = useState(false);

  useEffect(() => {
    if (!dirty) {
      setDraft(cloneData(portfolio));
    }
  }, [portfolio, dirty]);

  useEffect(() => {
    let active = true;
    fetch('/api/auth/status')
      .then(async (res) => {
        const ct = res.headers.get('content-type') || '';
        if (!res.ok || !ct.includes('application/json')) {
          throw new Error('backend_unavailable');
        }
        return (await res.json()) as {
          authenticated: boolean;
          mode: 'env' | 'claimed' | 'unclaimed';
        };
      })
      .then((data) => {
        if (!active) return;
        setAuthMode(data.mode);
        if (data.mode === 'unclaimed') {
          setAuthStatus('unclaimed');
        } else {
          setAuthStatus('locked');
        }
      })
      .catch(() => {
        if (active) setAuthStatus('offline');
      });
    return () => {
      active = false;
    };
  }, []);

  const fetchMessages = useCallback(async (token: string) => {
    if (!token) return;
    setLoadingMessages(true);
    try {
      const res = await fetch('/api/messages', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        const list = (await res.json()) as ContactMessage[];
        setMessages(list);
      }
    } finally {
      setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (authStatus === 'unlocked' && adminToken) {
      fetchMessages(adminToken);
    }
  }, [authStatus, adminToken, fetchMessages]);

  const handleSetupPasscode = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcodeInput.length < 8) {
      setAuthError('Passcode must be at least 8 characters.');
      return;
    }
    if (passcodeInput !== confirmInput) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not initialize passcode.');
      } else {
        setAdminToken(data.token);
        setAuthMode('claimed');
        setAuthStatus('unlocked');
        setPasscodeInput('');
        setConfirmInput('');
      }
    } catch {
      setAuthError('Network error initializing passcode.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode: passcodeInput }),
      });
      const ct = res.headers.get('content-type') || '';
      if (!ct.includes('application/json')) {
        setAuthStatus('offline');
        return;
      }
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid passcode.');
      } else {
        setAdminToken(data.token);
        setAuthStatus('unlocked');
        setPasscodeInput('');
      }
    } catch {
      setAuthError('Could not reach the authentication server.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      }).catch(() => {});
    }
    setAdminToken('');
    setStaticDraftMode(false);
    setAuthStatus(authStatus === 'offline' ? 'offline' : 'locked');
  };

  const updateDraft = (updater: (prev: PortfolioData) => PortfolioData) => {
    setDraft((prev) => updater(cloneData(prev)));
    setDirty(true);
    setStatusMessage('');
  };

  const handleSave = async () => {
    if (staticDraftMode) {
      onPortfolioUpdated(draft);
      setDirty(false);
      setStatusMessage(
        'Updated live session preview. Export JSON Snapshot in Overview to update src/data/defaultPortfolio.ts permanently.'
      );
      return;
    }
    setSaving(true);
    setStatusMessage('');
    try {
      const res = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify(draft),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage(data.error || 'Failed to save changes.');
      } else {
        onPortfolioUpdated(data as PortfolioData);
        setDraft(cloneData(data as PortfolioData));
        setDirty(false);
        setStatusMessage('All changes saved to server storage.');
      }
    } catch {
      setStatusMessage('Network error saving changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleResetDefaults = async () => {
    setSaving(true);
    setStatusMessage('');
    try {
      const res = await fetch('/api/portfolio/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` },
      });
      if (res.ok) {
        const fresh = (await res.json()) as PortfolioData;
        onPortfolioUpdated(fresh);
        setDraft(cloneData(fresh));
        setDirty(false);
        setStatusMessage('Portfolio restored to default configuration.');
      }
    } finally {
      setSaving(false);
    }
  };

  const handleUploadFile = async (
    file: File,
    fieldKey: string,
    onSuccess: (uploadedUrl: string) => void
  ) => {
    if (file.size > 2 * 1024 * 1024) {
      setStatusMessage('Upload rejected: image must be 2 MB or smaller.');
      return;
    }
    setUploadingField(fieldKey);
    setStatusMessage('');
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Failed reading file'));
        reader.readAsDataURL(file);
      });
      const res = await fetch('/api/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ filename: file.name, dataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatusMessage(data.error || 'Image upload failed.');
      } else {
        onSuccess(data.url);
        setStatusMessage('Image uploaded. Click Save Changes to publish.');
      }
    } catch {
      setStatusMessage('Failed to upload image.');
    } finally {
      setUploadingField(null);
    }
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'retro-future-portfolio.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = async (file: File) => {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as PortfolioData;
      if (!parsed.personal || !parsed.hero || !Array.isArray(parsed.projects)) {
        setStatusMessage('Invalid portfolio JSON format.');
        return;
      }
      setDraft(parsed);
      setDirty(true);
      setStatusMessage('Imported JSON into draft. Click Save Changes to persist.');
    } catch {
      setStatusMessage('Could not parse JSON file.');
    }
  };

  const handleToggleMessageRead = async (id: string) => {
    const res = await fetch(`/api/messages/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      setMessages(await res.json());
    }
  };

  const handleDeleteMessage = async (id: string) => {
    const res = await fetch(`/api/messages/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    if (res.ok) {
      setMessages(await res.json());
    }
  };

  const unreadCount = messages.filter((m) => !m.read).length;

  // Authentication Gate
  if (authStatus !== 'unlocked' && !staticDraftMode) {
    return (
      <div className="min-h-screen bg-[#101B19] text-[#F0EBDD] flex flex-col items-center justify-center px-4 py-12 retro-grid-bg">
        <div className="w-full max-w-md border border-[#89948C]/35 bg-[#192723]">
          <div className="flex items-center justify-between border-b border-[#89948C]/25 bg-[#101B19] px-5 py-3">
            <span className="font-mono text-xs text-[#D6B77B]">
              {portfolio.personal.brandName} · ADMIN CONSOLE
            </span>
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#89948C] hover:text-[#F0EBDD]"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Portfolio</span>
            </button>
          </div>

          {authStatus === 'loading' ? (
            <div className="p-8 font-mono text-xs text-[#89948C]">Checking server session...</div>
          ) : authStatus === 'offline' ? (
            <div className="p-6 sm:p-8 space-y-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#D6B77B]">
                  <ServerOff className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <h1 className="font-display text-xl font-bold text-[#F0EBDD]">
                    Backend Server Not Running
                  </h1>
                </div>
                <p className="text-sm text-[#F0EBDD]/85 leading-relaxed">
                  Halaman ini berjalan sebagai build frontend statis (misalnya Vercel/GitHub Pages tanpa proses Node <code className="text-[#D6B77B]">server.ts</code>), sehingga autentikasi server dan penyimpanan file tidak aktif.
                </p>
                <p className="text-xs font-mono text-[#89948C] leading-relaxed">
                  Untuk mengaktifkan /admin penuh dari GitHub, jalankan server Node (<code className="text-[#D7E6C4]">npm run build &amp;&amp; npm start</code>) dengan environment variable <code className="text-[#D7E6C4]">ADMIN_PASSCODE</code> di host Node (Render, Railway, Fly.io, atau VPS).
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setStaticDraftMode(true)}
                  className="w-full bg-[#A4D65E] px-4 py-3 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4]"
                >
                  Open Local Draft Editor (Export JSON)
                </button>
                <button
                  type="button"
                  onClick={onExitAdmin}
                  className="w-full border border-[#89948C]/35 px-4 py-2.5 font-mono text-xs text-[#F0EBDD] hover:border-[#A4D65E]"
                >
                  Back to Portfolio
                </button>
              </div>
            </div>
          ) : authStatus === 'unclaimed' ? (
            <form onSubmit={handleSetupPasscode} className="p-6 sm:p-8 space-y-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#A4D65E]">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <h1 className="font-display text-xl font-bold text-[#F0EBDD]">
                    Initialize Admin Passcode
                  </h1>
                </div>
                <p className="text-sm text-[#F0EBDD]/80 leading-relaxed">
                  No admin passcode is configured yet. Create a passcode (minimum 8 characters) to lock this /admin console. You can also set it via the <code className="text-[#D6B77B]">ADMIN_PASSCODE</code> environment variable.
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="setup-pass" className="block font-mono text-xs text-[#D7E6C4]">
                  New Admin Passcode
                </label>
                <div className="relative">
                  <input
                    id="setup-pass"
                    type={showPasscode ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    className="w-full border border-[#89948C]/35 bg-[#101B19] pl-3.5 pr-10 py-2.5 text-sm text-[#F0EBDD] focus:border-[#A4D65E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((v) => !v)}
                    aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#89948C] hover:text-[#F0EBDD]"
                  >
                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="setup-confirm" className="block font-mono text-xs text-[#D7E6C4]">
                  Confirm Passcode
                </label>
                <input
                  id="setup-confirm"
                  type={showPasscode ? 'text' : 'password'}
                  required
                  minLength={8}
                  value={confirmInput}
                  onChange={(e) => setConfirmInput(e.target.value)}
                  className="w-full border border-[#89948C]/35 bg-[#101B19] px-3.5 py-2.5 text-sm text-[#F0EBDD] focus:border-[#A4D65E] focus:outline-none"
                />
              </div>

              {authError && <p className="font-mono text-xs text-[#D6B77B]">{authError}</p>}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full bg-[#A4D65E] px-4 py-3 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4] disabled:opacity-60"
              >
                {authBusy ? 'Initializing...' : 'Set Passcode & Enter Console'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="p-6 sm:p-8 space-y-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-[#A4D65E]">
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <h1 className="font-display text-xl font-bold text-[#F0EBDD]">
                    Protected Admin Route
                  </h1>
                </div>
                <p className="text-sm text-[#F0EBDD]/80">
                  {authMode === 'env'
                    ? 'Enter the ADMIN_PASSCODE configured in your server environment / Secrets.'
                    : 'Enter your initialized admin passcode to manage portfolio content and inbox messages.'}
                </p>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="login-pass" className="block font-mono text-xs text-[#D7E6C4]">
                  Passcode
                </label>
                <div className="relative">
                  <input
                    id="login-pass"
                    type={showPasscode ? 'text' : 'password'}
                    required
                    value={passcodeInput}
                    onChange={(e) => setPasscodeInput(e.target.value)}
                    className="w-full border border-[#89948C]/35 bg-[#101B19] pl-3.5 pr-10 py-2.5 text-sm text-[#F0EBDD] focus:border-[#A4D65E] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((v) => !v)}
                    aria-label={showPasscode ? 'Hide passcode' : 'Show passcode'}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#89948C] hover:text-[#F0EBDD]"
                  >
                    {showPasscode ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {authError && <p className="font-mono text-xs text-[#D6B77B]">{authError}</p>}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full bg-[#A4D65E] px-4 py-3 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4] disabled:opacity-60"
              >
                {authBusy ? 'Verifying...' : 'Unlock Console'}
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#101B19] text-[#F0EBDD] flex flex-col">
      {/* Top CMS Bar */}
      <header className="sticky top-0 z-30 border-b border-[#89948C]/25 bg-[#101B19]/95 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 font-mono text-xs text-[#D7E6C4] hover:text-[#A4D65E] whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Preview Site</span>
            </button>
            <span className="text-[#89948C]" aria-hidden="true">/</span>
            <span className="font-display font-bold text-sm sm:text-base truncate">
              CMS Console
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className={`inline-flex items-center gap-2 px-4 py-2 font-mono text-xs font-semibold transition-colors whitespace-nowrap ${
                dirty
                  ? 'bg-[#A4D65E] text-[#101B19] hover:bg-[#D7E6C4]'
                  : 'border border-[#89948C]/35 bg-[#192723] text-[#F0EBDD] hover:border-[#A4D65E]'
              }`}
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{saving ? 'Saving...' : dirty ? 'Save Changes*' : 'Saved'}</span>
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 border border-[#89948C]/35 px-3 py-2 font-mono text-xs text-[#89948C] hover:text-[#F0EBDD] whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl w-full px-4 sm:px-6 lg:px-8 py-8 flex-1">
        {statusMessage && (
          <div
            role="status"
            className="mb-6 border border-[#A4D65E]/50 bg-[#192723] px-4 py-3 font-mono text-xs text-[#D7E6C4] flex items-center justify-between gap-4"
          >
            <span>{statusMessage}</span>
            <button
              type="button"
              onClick={() => setStatusMessage('')}
              className="text-[#89948C] hover:text-[#F0EBDD]"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Section Tabs */}
        <div
          role="tablist"
          aria-label="CMS management tabs"
          className="flex flex-wrap gap-1.5 mb-8 border border-[#89948C]/25 bg-[#192723] p-1.5"
        >
          {(
            [
              { id: 'overview', label: 'Overview' },
              { id: 'profile', label: 'Profile & Hero' },
              { id: 'projects', label: `Projects (${draft.projects.length})` },
              { id: 'skills', label: `Skills (${draft.skills.length})` },
              { id: 'timeline', label: `Timeline (${draft.timeline.length})` },
              { id: 'certificates', label: `Certificates (${draft.certificates.length})` },
              { id: 'socials', label: `Socials (${draft.socials.length})` },
              { id: 'inbox', label: `Inbox (${unreadCount})` },
            ] as Array<{ id: AdminTab; label: string }>
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={tab === item.id}
              onClick={() => setTab(item.id)}
              className={`px-3 py-2 font-mono text-xs whitespace-nowrap transition-colors ${
                tab === item.id
                  ? 'bg-[#A4D65E] text-[#101B19] font-semibold'
                  : 'text-[#F0EBDD]/80 hover:text-[#F0EBDD] hover:bg-[#244C3B]/40'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* TAB: OVERVIEW */}
        {tab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="border border-[#89948C]/25 bg-[#192723] p-5">
                <p className="font-mono text-xs text-[#89948C]">Projects</p>
                <p className="font-display text-3xl font-bold mt-1 tabular-nums">
                  {draft.projects.length}
                </p>
              </div>
              <div className="border border-[#89948C]/25 bg-[#192723] p-5">
                <p className="font-mono text-xs text-[#89948C]">Skills</p>
                <p className="font-display text-3xl font-bold mt-1 tabular-nums">
                  {draft.skills.length}
                </p>
              </div>
              <div className="border border-[#89948C]/25 bg-[#192723] p-5">
                <p className="font-mono text-xs text-[#89948C]">Timeline Entries</p>
                <p className="font-display text-3xl font-bold mt-1 tabular-nums">
                  {draft.timeline.length}
                </p>
              </div>
              <div className="border border-[#89948C]/25 bg-[#192723] p-5">
                <p className="font-mono text-xs text-[#89948C]">Inbox Messages</p>
                <p className="font-display text-3xl font-bold mt-1 tabular-nums text-[#A4D65E]">
                  {messages.length}
                </p>
              </div>
            </div>

            <div className="border border-[#89948C]/25 bg-[#192723] p-6 space-y-4">
              <h2 className="font-display text-xl font-bold">
                Content Configuration &amp; Persistence
              </h2>
              <p className="text-sm text-[#F0EBDD]/80 leading-relaxed max-w-3xl">
                Changes saved in this console persist to <code className="text-[#D6B77B]">data/portfolio.json</code> on the Express server, and uploaded images are stored in <code className="text-[#D6B77B]">data/uploads/</code>. You can also edit <code className="text-[#D6B77B]">src/data/defaultPortfolio.ts</code> directly in source control or export/import JSON snapshots below.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex items-center gap-2 border border-[#89948C]/40 bg-[#101B19] px-4 py-2 font-mono text-xs text-[#F0EBDD] hover:border-[#A4D65E]"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Export JSON Snapshot</span>
                </button>

                <label className="inline-flex items-center gap-2 border border-[#89948C]/40 bg-[#101B19] px-4 py-2 font-mono text-xs text-[#D7E6C4] hover:border-[#A4D65E] cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Import JSON</span>
                  <input
                    type="file"
                    accept="application/json"
                    className="sr-only"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImportJson(file);
                    }}
                  />
                </label>

                <button
                  type="button"
                  onClick={handleResetDefaults}
                  className="inline-flex items-center gap-2 border border-[#D6B77B]/40 bg-[#101B19] px-4 py-2 font-mono text-xs text-[#D6B77B] hover:border-[#D6B77B]"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset to Defaults</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB: PROFILE & HERO & THEME */}
        {tab === 'profile' && (
          <div className="space-y-6">
            <div className="border border-[#89948C]/25 bg-[#192723] p-6 space-y-5">
              <h2 className="font-display text-xl font-bold">Personal &amp; System Identity</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(
                  [
                    ['brandName', 'Brand Wordmark'],
                    ['fullName', 'Full Name'],
                    ['role', 'Role Title'],
                    ['location', 'Location'],
                    ['focus', 'Current Focus'],
                    ['status', 'System Status'],
                    ['availability', 'Availability Line'],
                    ['email', 'Public Email'],
                    ['educationSummary', 'Education Summary'],
                    ['resumeUrl', 'External Resume PDF URL (optional)'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="space-y-1.5">
                    <label className="block font-mono text-xs text-[#D7E6C4]">{label}</label>
                    <input
                      type="text"
                      value={draft.personal[key]}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          personal: { ...d.personal, [key]: e.target.value },
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-3 py-2 text-sm text-[#F0EBDD] focus:border-[#A4D65E] focus:outline-none"
                    />
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-xs text-[#D7E6C4]">Tagline</label>
                <input
                  type="text"
                  value={draft.personal.tagline}
                  onChange={(e) =>
                    updateDraft((d) => ({
                      ...d,
                      personal: { ...d.personal, tagline: e.target.value },
                    }))
                  }
                  className="w-full border border-[#89948C]/35 bg-[#101B19] px-3 py-2 text-sm text-[#F0EBDD] focus:border-[#A4D65E] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-xs text-[#D7E6C4]">Short Bio</label>
                <textarea
                  rows={3}
                  value={draft.personal.shortBio}
                  onChange={(e) =>
                    updateDraft((d) => ({
                      ...d,
                      personal: { ...d.personal, shortBio: e.target.value },
                    }))
                  }
                  className="w-full border border-[#89948C]/35 bg-[#101B19] px-3 py-2 text-sm text-[#F0EBDD] focus:border-[#A4D65E] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-xs text-[#D7E6C4]">
                  Personal Development Statement
                </label>
                <textarea
                  rows={3}
                  value={draft.personal.statement}
                  onChange={(e) =>
                    updateDraft((d) => ({
                      ...d,
                      personal: { ...d.personal, statement: e.target.value },
                    }))
                  }
                  className="w-full border border-[#89948C]/35 bg-[#101B19] px-3 py-2 text-sm text-[#F0EBDD] focus:border-[#A4D65E] focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label className="block font-mono text-xs text-[#D7E6C4]">
                  Interests (comma-separated)
                </label>
                <input
                  type="text"
                  value={draft.personal.interests.join(', ')}
                  onChange={(e) =>
                    updateDraft((d) => ({
                      ...d,
                      personal: {
                        ...d.personal,
                        interests: e.target.value
                          .split(',')
                          .map((s) => s.trim())
                          .filter(Boolean),
                      },
                    }))
                  }
                  className="w-full border border-[#89948C]/35 bg-[#101B19] px-3 py-2 text-sm text-[#F0EBDD] focus:border-[#A4D65E] focus:outline-none"
                />
              </div>

              {/* Image Uploads */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2 border-t border-[#89948C]/20">
                {(
                  [
                    ['avatarImage', 'Profile Portrait'],
                    ['heroImage', 'Hero Workstation Image'],
                    ['hardwareImage', 'About Hardware Image'],
                  ] as const
                ).map(([field, label]) => (
                  <div key={field} className="space-y-2 border border-[#89948C]/25 bg-[#101B19] p-3">
                    <p className="font-mono text-xs text-[#D6B77B]">{label}</p>
                    <input
                      type="text"
                      value={draft.personal[field]}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          personal: { ...d.personal, [field]: e.target.value },
                        }))
                      }
                      className="w-full border border-[#89948C]/30 bg-[#192723] px-2.5 py-1.5 font-mono text-[11px] text-[#F0EBDD]"
                    />
                    <label className="inline-flex items-center gap-1.5 border border-[#A4D65E]/50 px-2.5 py-1.5 font-mono text-[11px] text-[#A4D65E] hover:bg-[#A4D65E]/10 cursor-pointer">
                      <Upload className="w-3 h-3" aria-hidden="true" />
                      <span>
                        {uploadingField === field ? 'Uploading...' : 'Upload Image'}
                      </span>
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        className="sr-only"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handleUploadFile(file, field, (url) =>
                              updateDraft((d) => ({
                                ...d,
                                personal: { ...d.personal, [field]: url },
                              }))
                            );
                          }
                        }}
                      />
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="border border-[#89948C]/25 bg-[#192723] p-6 space-y-4">
              <h2 className="font-display text-xl font-bold">Hero Copy &amp; Display Settings</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block font-mono text-xs text-[#D7E6C4]">Hero Headline</label>
                  <input
                    type="text"
                    value={draft.hero.headline}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        hero: { ...d.hero, headline: e.target.value },
                      }))
                    }
                    className="w-full border border-[#89948C]/35 bg-[#101B19] px-3 py-2 text-sm text-[#F0EBDD]"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block font-mono text-xs text-[#D7E6C4]">Hero Subheadline</label>
                  <input
                    type="text"
                    value={draft.hero.subheadline}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        hero: { ...d.hero, subheadline: e.target.value },
                      }))
                    }
                    className="w-full border border-[#89948C]/35 bg-[#101B19] px-3 py-2 text-sm text-[#F0EBDD]"
                  />
                </div>
                <div className="space-y-1.5 sm:col-span-2">
                  <label className="block font-mono text-xs text-[#D7E6C4]">Hero Intro</label>
                  <textarea
                    rows={2}
                    value={draft.hero.intro}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        hero: { ...d.hero, intro: e.target.value },
                      }))
                    }
                    className="w-full border border-[#89948C]/35 bg-[#101B19] px-3 py-2 text-sm text-[#F0EBDD]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-3 border-t border-[#89948C]/20 font-mono text-xs">
                {(
                  [
                    ['showBootSequence', 'Enable Boot Sequence'],
                    ['showScanlines', 'Subtle Scanline Overlay'],
                    ['subtleCursorGlow', 'Desktop Cursor Glow'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="inline-flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.theme[key]}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          theme: { ...d.theme, [key]: e.target.checked },
                        }))
                      }
                      className="accent-[#A4D65E]"
                    />
                    <span>{label}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB: PROJECTS */}
        {tab === 'projects' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Manage Digital Archive</h2>
              <button
                type="button"
                onClick={() => {
                  const nextNum = String(draft.projects.length + 1).padStart(3, '0');
                  const newProj: ProjectItem = {
                    id: `proj-${Date.now()}`,
                    code: `PROJECT_${nextNum}`,
                    title: 'New Project',
                    shortDescription: 'Concise description of the project.',
                    category: 'Web Development',
                    status: 'ACTIVE',
                    techStack: ['TypeScript', 'React'],
                    blueprintType: 'terminal',
                    githubUrl: '',
                    liveUrl: '',
                    overview: 'Detailed overview of the architecture and goals.',
                    problemStatement: 'What problem this build addresses.',
                    solution: 'How it was engineered.',
                    keyFeatures: ['Feature one'],
                    challenges: 'Technical trade-offs and lessons learned.',
                    screenshots: [],
                    year: String(new Date().getFullYear()),
                  };
                  updateDraft((d) => ({ ...d, projects: [newProj, ...d.projects] }));
                }}
                className="inline-flex items-center gap-1.5 bg-[#A4D65E] px-4 py-2 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Project</span>
              </button>
            </div>

            {draft.projects.map((proj, index) => (
              <div
                key={proj.id}
                className="border border-[#89948C]/30 bg-[#192723] p-5 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#89948C]/20 pb-3">
                  <span className="font-mono text-xs text-[#A4D65E]">
                    #{index + 1} · {proj.code} — {proj.title}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={index === 0}
                      aria-label={`Move ${proj.title} up`}
                      onClick={() =>
                        updateDraft((d) => {
                          const list = [...d.projects];
                          [list[index - 1], list[index]] = [list[index], list[index - 1]];
                          return { ...d, projects: list };
                        })
                      }
                      className="p-1.5 border border-[#89948C]/30 text-[#F0EBDD] disabled:opacity-35 hover:border-[#A4D65E]"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={index === draft.projects.length - 1}
                      aria-label={`Move ${proj.title} down`}
                      onClick={() =>
                        updateDraft((d) => {
                          const list = [...d.projects];
                          [list[index + 1], list[index]] = [list[index], list[index + 1]];
                          return { ...d, projects: list };
                        })
                      }
                      className="p-1.5 border border-[#89948C]/30 text-[#F0EBDD] disabled:opacity-35 hover:border-[#A4D65E]"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete ${proj.title}`}
                      onClick={() =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.filter((p) => p.id !== proj.id),
                        }))
                      }
                      className="p-1.5 border border-[#89948C]/30 text-[#D6B77B] hover:border-[#D6B77B]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">Code</label>
                    <input
                      type="text"
                      value={proj.code}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id ? { ...p, code: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">Title</label>
                    <input
                      type="text"
                      value={proj.title}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id ? { ...p, title: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">
                      Category
                    </label>
                    <select
                      value={proj.category}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id
                              ? { ...p, category: e.target.value as ProjectCategory }
                              : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    >
                      {PROJECT_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">Status</label>
                    <select
                      value={proj.status}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id
                              ? { ...p, status: e.target.value as ProjectStatus }
                              : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    >
                      {PROJECT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">Year</label>
                    <input
                      type="text"
                      value={proj.year}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id ? { ...p, year: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">
                      Blueprint Fallback
                    </label>
                    <select
                      value={proj.blueprintType}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id
                              ? { ...p, blueprintType: e.target.value as BlueprintType }
                              : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    >
                      {BLUEPRINTS.map((b) => (
                        <option key={b} value={b}>
                          {b}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">
                      Tech Stack (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={proj.techStack.join(', ')}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id
                              ? {
                                  ...p,
                                  techStack: e.target.value
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                }
                              : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">
                      GitHub URL
                    </label>
                    <input
                      type="text"
                      value={proj.githubUrl}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id ? { ...p, githubUrl: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">
                      Live Demo URL
                    </label>
                    <input
                      type="text"
                      value={proj.liveUrl}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id ? { ...p, liveUrl: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">
                      Short Description
                    </label>
                    <textarea
                      rows={2}
                      value={proj.shortDescription}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id ? { ...p, shortDescription: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">
                      Overview
                    </label>
                    <textarea
                      rows={2}
                      value={proj.overview}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id ? { ...p, overview: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">
                      Problem Statement
                    </label>
                    <textarea
                      rows={2}
                      value={proj.problemStatement}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id ? { ...p, problemStatement: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">
                      Solution
                    </label>
                    <textarea
                      rows={2}
                      value={proj.solution}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id ? { ...p, solution: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">
                      Key Features (one per line)
                    </label>
                    <textarea
                      rows={2}
                      value={proj.keyFeatures.join('\n')}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id
                              ? {
                                  ...p,
                                  keyFeatures: e.target.value
                                    .split('\n')
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                }
                              : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    />
                  </div>
                  <div>
                    <label className="block font-mono text-[11px] text-[#89948C] mb-1">
                      Challenges
                    </label>
                    <textarea
                      rows={2}
                      value={proj.challenges}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          projects: d.projects.map((p) =>
                            p.id === proj.id ? { ...p, challenges: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                    />
                  </div>
                </div>

                {/* Real Project Thumbnail Upload */}
                <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[#89948C]/20">
                  <input
                    type="text"
                    placeholder="Thumbnail screenshot URL (optional; leave blank for vector blueprint)"
                    value={proj.thumbnailUrl || ''}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        projects: d.projects.map((p) =>
                          p.id === proj.id ? { ...p, thumbnailUrl: e.target.value } : p
                        ),
                      }))
                    }
                    className="flex-1 min-w-[220px] border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 font-mono text-[11px] text-[#F0EBDD]"
                  />
                  <label className="inline-flex items-center gap-1.5 border border-[#A4D65E]/50 px-3 py-1.5 font-mono text-[11px] text-[#A4D65E] hover:bg-[#A4D65E]/10 cursor-pointer">
                    <Upload className="w-3 h-3" aria-hidden="true" />
                    <span>
                      {uploadingField === proj.id ? 'Uploading...' : 'Upload Screenshot'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleUploadFile(file, proj.id, (url) =>
                            updateDraft((d) => ({
                              ...d,
                              projects: d.projects.map((p) =>
                                p.id === proj.id ? { ...p, thumbnailUrl: url } : p
                              ),
                            }))
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB: SKILLS */}
        {tab === 'skills' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Manage Technical Inventory</h2>
              <button
                type="button"
                onClick={() => {
                  const newSkill: SkillItem = {
                    id: `skill-${Date.now()}`,
                    name: 'New Technology',
                    category: 'Tools & Technologies',
                    icon: 'Code2',
                    level: '',
                    description: '',
                  };
                  updateDraft((d) => ({ ...d, skills: [newSkill, ...d.skills] }));
                }}
                className="inline-flex items-center gap-1.5 bg-[#A4D65E] px-4 py-2 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Skill</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {draft.skills.map((skill) => (
                <div
                  key={skill.id}
                  className="border border-[#89948C]/30 bg-[#192723] p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <input
                      type="text"
                      value={skill.name}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          skills: d.skills.map((s) =>
                            s.id === skill.id ? { ...s, name: e.target.value } : s
                          ),
                        }))
                      }
                      className="flex-1 border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-sm font-semibold text-[#F0EBDD]"
                    />
                    <button
                      type="button"
                      aria-label={`Delete ${skill.name}`}
                      onClick={() =>
                        updateDraft((d) => ({
                          ...d,
                          skills: d.skills.filter((s) => s.id !== skill.id),
                        }))
                      }
                      className="p-2 border border-[#89948C]/30 text-[#D6B77B] hover:border-[#D6B77B]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <select
                      value={skill.category}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          skills: d.skills.map((s) =>
                            s.id === skill.id
                              ? { ...s, category: e.target.value as SkillCategory }
                              : s
                          ),
                        }))
                      }
                      className="border border-[#89948C]/35 bg-[#101B19] px-2 py-1.5 text-xs text-[#F0EBDD]"
                    >
                      {SKILL_CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>

                    <select
                      value={skill.icon}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          skills: d.skills.map((s) =>
                            s.id === skill.id ? { ...s, icon: e.target.value } : s
                          ),
                        }))
                      }
                      className="border border-[#89948C]/35 bg-[#101B19] px-2 py-1.5 text-xs text-[#F0EBDD]"
                    >
                      {SKILL_ICONS.map((ic) => (
                        <option key={ic} value={ic}>
                          Icon: {ic}
                        </option>
                      ))}
                    </select>
                  </div>

                  <input
                    type="text"
                    placeholder="Optional level / context (e.g., Production, Primary)"
                    value={skill.level || ''}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        skills: d.skills.map((s) =>
                          s.id === skill.id ? { ...s, level: e.target.value } : s
                        ),
                      }))
                    }
                    className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />

                  <input
                    type="text"
                    placeholder="Short description"
                    value={skill.description || ''}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        skills: d.skills.map((s) =>
                          s.id === skill.id ? { ...s, description: e.target.value } : s
                        ),
                      }))
                    }
                    className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: TIMELINE */}
        {tab === 'timeline' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Manage Experience &amp; Education</h2>
              <button
                type="button"
                onClick={() => {
                  const newEntry: TimelineEntry = {
                    id: `tl-${Date.now()}`,
                    type: 'Experience',
                    institution: 'Organization Name',
                    position: 'Role or Degree',
                    startDate: 'Jan 2026',
                    endDate: 'Present',
                    description: 'Summary of work or coursework.',
                    achievements: ['Key milestone'],
                  };
                  updateDraft((d) => ({ ...d, timeline: [newEntry, ...d.timeline] }));
                }}
                className="inline-flex items-center gap-1.5 bg-[#A4D65E] px-4 py-2 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Entry</span>
              </button>
            </div>

            {draft.timeline.map((entry, idx) => (
              <div
                key={entry.id}
                className="border border-[#89948C]/30 bg-[#192723] p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-3 border-b border-[#89948C]/20 pb-2.5">
                  <span className="font-mono text-xs text-[#D6B77B]">
                    LOG_{String(idx + 1).padStart(3, '0')} · {entry.institution}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        updateDraft((d) => {
                          const list = [...d.timeline];
                          [list[idx - 1], list[idx]] = [list[idx], list[idx - 1]];
                          return { ...d, timeline: list };
                        })
                      }
                      className="p-1.5 border border-[#89948C]/30 disabled:opacity-35"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === draft.timeline.length - 1}
                      onClick={() =>
                        updateDraft((d) => {
                          const list = [...d.timeline];
                          [list[idx + 1], list[idx]] = [list[idx], list[idx + 1]];
                          return { ...d, timeline: list };
                        })
                      }
                      className="p-1.5 border border-[#89948C]/30 disabled:opacity-35"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => ({
                          ...d,
                          timeline: d.timeline.filter((t) => t.id !== entry.id),
                        }))
                      }
                      className="p-1.5 border border-[#89948C]/30 text-[#D6B77B]"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <select
                    value={entry.type}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        timeline: d.timeline.map((t) =>
                          t.id === entry.id
                            ? { ...t, type: e.target.value as 'Experience' | 'Education' }
                            : t
                        ),
                      }))
                    }
                    className="border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  >
                    <option value="Experience">Experience</option>
                    <option value="Education">Education</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Start date"
                    value={entry.startDate}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        timeline: d.timeline.map((t) =>
                          t.id === entry.id ? { ...t, startDate: e.target.value } : t
                        ),
                      }))
                    }
                    className="border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />
                  <input
                    type="text"
                    placeholder="End date"
                    value={entry.endDate}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        timeline: d.timeline.map((t) =>
                          t.id === entry.id ? { ...t, endDate: e.target.value } : t
                        ),
                      }))
                    }
                    className="border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Institution or Company"
                    value={entry.institution}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        timeline: d.timeline.map((t) =>
                          t.id === entry.id ? { ...t, institution: e.target.value } : t
                        ),
                      }))
                    }
                    className="border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />
                  <input
                    type="text"
                    placeholder="Position or Degree"
                    value={entry.position}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        timeline: d.timeline.map((t) =>
                          t.id === entry.id ? { ...t, position: e.target.value } : t
                        ),
                      }))
                    }
                    className="border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />
                </div>

                <textarea
                  rows={2}
                  placeholder="Description"
                  value={entry.description}
                  onChange={(e) =>
                    updateDraft((d) => ({
                      ...d,
                      timeline: d.timeline.map((t) =>
                        t.id === entry.id ? { ...t, description: e.target.value } : t
                      ),
                    }))
                  }
                  className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                />

                <textarea
                  rows={2}
                  placeholder="Achievements (one per line)"
                  value={entry.achievements.join('\n')}
                  onChange={(e) =>
                    updateDraft((d) => ({
                      ...d,
                      timeline: d.timeline.map((t) =>
                        t.id === entry.id
                          ? {
                              ...t,
                              achievements: e.target.value
                                .split('\n')
                                .map((s) => s.trim())
                                .filter(Boolean),
                            }
                          : t
                      ),
                    }))
                  }
                  className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                />
              </div>
            ))}
          </div>
        )}

        {/* TAB: CERTIFICATES */}
        {tab === 'certificates' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Manage Certificates</h2>
              <button
                type="button"
                onClick={() => {
                  const nextNum = String(draft.certificates.length + 1).padStart(3, '0');
                  const newCert: CertificateItem = {
                    id: `cert-${Date.now()}`,
                    code: `CERT_${nextNum}`,
                    title: 'New Certificate',
                    issuer: 'Issuing Organization',
                    issueDate: '2026',
                    credentialUrl: '',
                    summary: 'Verification details and scope.',
                  };
                  updateDraft((d) => ({ ...d, certificates: [newCert, ...d.certificates] }));
                }}
                className="inline-flex items-center gap-1.5 bg-[#A4D65E] px-4 py-2 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Certificate</span>
              </button>
            </div>

            {draft.certificates.map((cert) => (
              <div
                key={cert.id}
                className="border border-[#89948C]/30 bg-[#192723] p-5 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs text-[#D6B77B]">{cert.code}</span>
                  <button
                    type="button"
                    onClick={() =>
                      updateDraft((d) => ({
                        ...d,
                        certificates: d.certificates.filter((c) => c.id !== cert.id),
                      }))
                    }
                    className="p-1.5 border border-[#89948C]/30 text-[#D6B77B]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Title"
                    value={cert.title}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        certificates: d.certificates.map((c) =>
                          c.id === cert.id ? { ...c, title: e.target.value } : c
                        ),
                      }))
                    }
                    className="border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />
                  <input
                    type="text"
                    placeholder="Issuing Organization"
                    value={cert.issuer}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        certificates: d.certificates.map((c) =>
                          c.id === cert.id ? { ...c, issuer: e.target.value } : c
                        ),
                      }))
                    }
                    className="border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />
                  <input
                    type="text"
                    placeholder="Issue Date"
                    value={cert.issueDate}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        certificates: d.certificates.map((c) =>
                          c.id === cert.id ? { ...c, issueDate: e.target.value } : c
                        ),
                      }))
                    }
                    className="border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />
                  <input
                    type="text"
                    placeholder="Credential URL"
                    value={cert.credentialUrl}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        certificates: d.certificates.map((c) =>
                          c.id === cert.id ? { ...c, credentialUrl: e.target.value } : c
                        ),
                      }))
                    }
                    className="border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />
                </div>

                <textarea
                  rows={2}
                  placeholder="Summary"
                  value={cert.summary}
                  onChange={(e) =>
                    updateDraft((d) => ({
                      ...d,
                      certificates: d.certificates.map((c) =>
                        c.id === cert.id ? { ...c, summary: e.target.value } : c
                      ),
                    }))
                  }
                  className="w-full border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                />

                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    placeholder="Certificate Image URL (optional)"
                    value={cert.imageUrl || ''}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        certificates: d.certificates.map((c) =>
                          c.id === cert.id ? { ...c, imageUrl: e.target.value } : c
                        ),
                      }))
                    }
                    className="flex-1 min-w-[220px] border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 font-mono text-[11px] text-[#F0EBDD]"
                  />
                  <label className="inline-flex items-center gap-1.5 border border-[#A4D65E]/50 px-3 py-1.5 font-mono text-[11px] text-[#A4D65E] hover:bg-[#A4D65E]/10 cursor-pointer">
                    <Upload className="w-3 h-3" aria-hidden="true" />
                    <span>
                      {uploadingField === cert.id ? 'Uploading...' : 'Upload Certificate'}
                    </span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          handleUploadFile(file, cert.id, (url) =>
                            updateDraft((d) => ({
                              ...d,
                              certificates: d.certificates.map((c) =>
                                c.id === cert.id ? { ...c, imageUrl: url } : c
                              ),
                            }))
                          );
                        }
                      }}
                    />
                  </label>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* TAB: SOCIALS */}
        {tab === 'socials' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Manage Social Links</h2>
              <button
                type="button"
                onClick={() => {
                  const newSoc: SocialLink = {
                    id: `soc-${Date.now()}`,
                    platform: 'GitHub',
                    handle: '@username',
                    url: 'https://github.com',
                  };
                  updateDraft((d) => ({ ...d, socials: [...d.socials, newSoc] }));
                }}
                className="inline-flex items-center gap-1.5 bg-[#A4D65E] px-4 py-2 font-mono text-xs font-semibold text-[#101B19] hover:bg-[#D7E6C4]"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Social Link</span>
              </button>
            </div>

            <div className="space-y-3">
              {draft.socials.map((soc) => (
                <div
                  key={soc.id}
                  className="border border-[#89948C]/30 bg-[#192723] p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center"
                >
                  <input
                    type="text"
                    placeholder="Platform"
                    value={soc.platform}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        socials: d.socials.map((s) =>
                          s.id === soc.id ? { ...s, platform: e.target.value } : s
                        ),
                      }))
                    }
                    className="sm:col-span-3 border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />
                  <input
                    type="text"
                    placeholder="Handle"
                    value={soc.handle}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        socials: d.socials.map((s) =>
                          s.id === soc.id ? { ...s, handle: e.target.value } : s
                        ),
                      }))
                    }
                    className="sm:col-span-3 border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />
                  <input
                    type="url"
                    placeholder="https://..."
                    value={soc.url}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        socials: d.socials.map((s) =>
                          s.id === soc.id ? { ...s, url: e.target.value } : s
                        ),
                      }))
                    }
                    className="sm:col-span-5 border border-[#89948C]/35 bg-[#101B19] px-2.5 py-1.5 text-xs text-[#F0EBDD]"
                  />
                  <button
                    type="button"
                    aria-label={`Delete ${soc.platform}`}
                    onClick={() =>
                      updateDraft((d) => ({
                        ...d,
                        socials: d.socials.filter((s) => s.id !== soc.id),
                      }))
                    }
                    className="sm:col-span-1 justify-self-end p-2 border border-[#89948C]/30 text-[#D6B77B]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB: CONTACT INBOX */}
        {tab === 'inbox' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold flex items-center gap-2">
                <Inbox className="w-5 h-5 text-[#A4D65E]" aria-hidden="true" />
                <span>Contact Form Inbox</span>
              </h2>
              <button
                type="button"
                onClick={() => fetchMessages(adminToken)}
                className="border border-[#89948C]/35 px-3 py-1.5 font-mono text-xs text-[#D7E6C4] hover:border-[#A4D65E]"
              >
                {loadingMessages ? 'Refreshing...' : 'Refresh'}
              </button>
            </div>

            {messages.length === 0 ? (
              <div className="border border-[#89948C]/25 bg-[#192723] p-8 text-center font-mono text-xs text-[#89948C]">
                No visitor messages yet. Submissions from the Contact form appear here.
              </div>
            ) : (
              <div className="space-y-3">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`border bg-[#192723] p-5 space-y-3 ${
                      msg.read ? 'border-[#89948C]/20 opacity-85' : 'border-[#A4D65E]/50'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#89948C]/20 pb-2.5">
                      <div>
                        <p className="font-display text-base font-bold text-[#F0EBDD]">
                          {msg.subject}
                        </p>
                        <p className="font-mono text-xs text-[#D6B77B]">
                          {msg.name} · {msg.email}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] text-[#89948C] tabular-nums">
                          {new Date(msg.createdAt).toLocaleString()}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleToggleMessageRead(msg.id)}
                          className="inline-flex items-center gap-1 border border-[#89948C]/35 px-2.5 py-1 font-mono text-[11px] text-[#A4D65E]"
                        >
                          <Check className="w-3 h-3" />
                          <span>{msg.read ? 'Read' : 'Mark Read'}</span>
                        </button>
                        <button
                          type="button"
                          aria-label="Delete message"
                          onClick={() => handleDeleteMessage(msg.id)}
                          className="p-1.5 border border-[#89948C]/30 text-[#D6B77B]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <p className="text-sm text-[#F0EBDD]/90 whitespace-pre-wrap leading-relaxed">
                      {msg.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
