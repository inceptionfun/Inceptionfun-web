import React, { useEffect, useState } from 'react';
import { CheckCircle2, Compass, X } from 'lucide-react';
import {
  COLLECTIVE_ROLES,
  type CollectiveRole,
  type MetaverseScene,
} from '../data/scenes';
import {
  formatCoords,
  validateIssueReport,
  validateJoinApplication,
} from '../utils/sceneLogic';
import { ThreeDioramaViewport } from './ThreeDioramaViewport';

/* -------------------- JOIN R&D MODAL -------------------- */
interface JoinRnDModalProps {
  open: boolean;
  initialRoleId?: CollectiveRole['id'];
  onClose: () => void;
  onSubmitted?: (applicantName: string, roleTitle: string) => void;
}

export const JoinRnDModal: React.FC<JoinRnDModalProps> = ({
  open,
  initialRoleId = 'architect',
  onClose,
  onSubmitted,
}) => {
  const [roleId, setRoleId] = useState<CollectiveRole['id']>(initialRoleId);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [note, setNote] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    setRoleId(initialRoleId);
  }, [initialRoleId]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateJoinApplication({
      name,
      email,
      roleId,
      portfolioUrl,
      note,
    });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    setSubmitted(true);
    const roleTitle = COLLECTIVE_ROLES.find((r) => r.id === roleId)?.title ?? roleId;
    onSubmitted?.(name.trim(), roleTitle);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setName('');
    setEmail('');
    setPortfolioUrl('');
    setNote('');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="join-modal-title"
    >
      <div className="cyber-panel relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-5 sm:p-6">
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close Join R&D modal"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 id="join-modal-title" className="font-display text-lg font-bold text-white uppercase">
          Join InceptionFun R&amp;D Collective
        </h2>
        <p className="mt-1 text-xs text-slate-300">
          Collaborate on Decentraland worlds, experimental mechanics, and weekly community playtests.
        </p>

        {submitted ? (
          <div className="mt-6 rounded-xl border border-cyan-400/40 bg-[#070b1e] p-5 text-center">
            <CheckCircle2 className="mx-auto h-9 w-9 text-cyan-300" />
            <h3 className="mt-2 font-display text-base font-bold text-white">
              Application Logged
            </h3>
            <p className="mt-1.5 text-sm text-slate-300">
              Thanks, {name}. Our collective leads review new{' '}
              {COLLECTIVE_ROLES.find((r) => r.id === roleId)?.title} submissions before the next weekly sprint.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="cyber-cta mt-4 rounded-lg px-5 py-2 text-xs font-semibold text-white uppercase"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4" noValidate>
            <div>
              <span className="mb-1.5 block text-xs font-semibold text-cyan-200 uppercase">
                Collective Role
              </span>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                {COLLECTIVE_ROLES.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setRoleId(r.id)}
                    className={`rounded-lg border px-3 py-2 text-left text-xs transition-colors ${
                      roleId === r.id
                        ? 'border-cyan-400 bg-cyan-500/20 text-white'
                        : 'border-white/10 bg-[#070b1e] text-slate-300 hover:border-white/30'
                    }`}
                  >
                    <span className="block font-semibold">{r.title}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="join-name" className="mb-1 block text-xs font-medium text-slate-300">
                  Name or Handle
                </label>
                <input
                  id="join-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full rounded-lg border border-cyan-400/30 bg-[#070b1e] px-3 py-2 text-sm text-white"
                />
                {errors.name && <p className="mt-1 text-xs text-rose-400">{errors.name}</p>}
              </div>

              <div>
                <label htmlFor="join-email" className="mb-1 block text-xs font-medium text-slate-300">
                  Email
                </label>
                <input
                  id="join-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="alex@studio.io"
                  className="w-full rounded-lg border border-cyan-400/30 bg-[#070b1e] px-3 py-2 text-sm text-white"
                />
                {errors.email && <p className="mt-1 text-xs text-rose-400">{errors.email}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="join-portfolio" className="mb-1 block text-xs font-medium text-slate-300">
                Portfolio / GitHub (Optional)
              </label>
              <input
                id="join-portfolio"
                type="url"
                value={portfolioUrl}
                onChange={(e) => setPortfolioUrl(e.target.value)}
                placeholder="https://github.com/..."
                className="w-full rounded-lg border border-cyan-400/30 bg-[#070b1e] px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label htmlFor="join-note" className="mb-1 block text-xs font-medium text-slate-300">
                What do you want to prototype?
              </label>
              <textarea
                id="join-note"
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Describe your spatial design, QA, or 3D asset focus..."
                className="w-full rounded-lg border border-cyan-400/30 bg-[#070b1e] px-3 py-2 text-sm text-white"
              />
              {errors.note && <p className="mt-1 text-xs text-rose-400">{errors.note}</p>}
            </div>

            <div className="flex justify-end gap-3 pt-1">
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cyber-cta rounded-lg px-5 py-2 text-xs font-semibold text-white uppercase"
              >
                Submit Application
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

/* -------------------- REPORT ISSUE MODAL -------------------- */
interface ReportIssueModalProps {
  open: boolean;
  scene: MetaverseScene;
  onClose: () => void;
}

export const ReportIssueModal: React.FC<ReportIssueModalProps> = ({
  open,
  scene,
  onClose,
}) => {
  const [category, setCategory] = useState('Collider / Physics');
  const [description, setDescription] = useState('');
  const [reporterHandle, setReporterHandle] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validateIssueReport({
      sceneId: scene.id,
      category,
      description,
      reporterHandle,
    });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setDescription('');
    setReporterHandle('');
    setErrors({});
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-modal-title"
    >
      <div className="cyber-panel relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl p-5 sm:p-6">
        <button
          type="button"
          onClick={resetAndClose}
          aria-label="Close Report Issue modal"
          className="absolute top-4 right-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        <h2 id="report-modal-title" className="font-display text-base font-bold text-white uppercase">
          Report Scene Issue
        </h2>
        <p className="mt-1 text-xs text-slate-300">
          Target parcel: {scene.title} ({formatCoords(scene.coords)})
        </p>

        {submitted ? (
          <div className="mt-5 rounded-xl border border-cyan-400/40 bg-[#070b1e] p-5 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-cyan-300" />
            <p className="mt-2 text-sm font-semibold text-white">Issue Ticket Queued</p>
            <p className="mt-1 text-xs text-slate-300">
              Our Alpha/Beta QA team will reproduce this in {scene.title}.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              className="cyber-cta mt-4 rounded-lg px-4 py-2 text-xs font-semibold text-white uppercase"
            >
              Close
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
            <div>
              <label htmlFor="issue-cat" className="mb-1 block text-xs font-medium text-slate-300">
                Issue Type
              </label>
              <select
                id="issue-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-cyan-400/30 bg-[#070b1e] px-3 py-2 text-sm text-white"
              >
                <option value="Collider / Physics">Collider / Physics</option>
                <option value="Audio Sync">Spatial Audio Sync</option>
                <option value="Wearable Kiosk">Wearable Kiosk</option>
                <option value="Performance / FPS">Performance / Frame Rate</option>
              </select>
            </div>

            <div>
              <label htmlFor="issue-handle" className="mb-1 block text-xs font-medium text-slate-300">
                Your Handle or Email
              </label>
              <input
                id="issue-handle"
                type="text"
                value={reporterHandle}
                onChange={(e) => setReporterHandle(e.target.value)}
                placeholder="@creator_handle"
                className="w-full rounded-lg border border-cyan-400/30 bg-[#070b1e] px-3 py-2 text-sm text-white"
              />
              {errors.reporterHandle && (
                <p className="mt-1 text-xs text-rose-400">{errors.reporterHandle}</p>
              )}
            </div>

            <div>
              <label htmlFor="issue-desc" className="mb-1 block text-xs font-medium text-slate-300">
                What happened?
              </label>
              <textarea
                id="issue-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Steps to reproduce inside the parcel..."
                className="w-full rounded-lg border border-cyan-400/30 bg-[#070b1e] px-3 py-2 text-sm text-white"
              />
              {errors.description && (
                <p className="mt-1 text-xs text-rose-400">{errors.description}</p>
              )}
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={resetAndClose}
                className="rounded-lg border border-white/15 px-4 py-2 text-xs font-medium text-slate-300 hover:text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="cyber-cta rounded-lg px-4 py-2 text-xs font-semibold text-white uppercase"
              >
                Submit Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

/* -------------------- FULLSCREEN TELEPORT / 3D EXPLORER MODAL -------------------- */
interface TeleportModalProps {
  open: boolean;
  scene: MetaverseScene;
  onClose: () => void;
}

export const TeleportModal: React.FC<TeleportModalProps> = ({ open, scene, onClose }) => {
  const [presetId, setPresetId] = useState(scene.cameraPresets[0]?.id ?? 'iso');
  const [selectedPropId, setSelectedPropId] = useState<string | null>(null);

  useEffect(() => {
    setPresetId(scene.cameraPresets[0]?.id ?? 'iso');
    setSelectedPropId(null);
  }, [scene.id, scene.cameraPresets]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-[#050816]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="teleport-modal-title"
    >
      <div className="flex items-center justify-between border-b border-cyan-400/25 bg-[#070b1e] px-5 py-3">
        <div className="flex items-center gap-3">
          <Compass className="h-5 w-5 text-cyan-300" aria-hidden="true" />
          <div>
            <h2 id="teleport-modal-title" className="font-display text-sm font-bold text-white uppercase sm:text-base">
              {scene.title} — Parcel ({formatCoords(scene.coords)})
            </h2>
            <p className="text-xs text-slate-400">
              Interactive 3D Teleport Explorer · Click scene props to inspect mechanics
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-cyan-400/40 bg-[#0b1026] px-3.5 py-1.5 text-xs font-semibold text-cyan-200 hover:text-white"
        >
          Exit Teleport View
        </button>
      </div>

      <div className="relative flex-1 p-3 sm:p-5">
        <ThreeDioramaViewport
          theme={scene.dioramaTheme}
          sceneTitle={scene.title}
          cameraPresets={scene.cameraPresets}
          activePresetId={presetId}
          onSelectPreset={setPresetId}
          interactiveProps={scene.interactiveProps}
          selectedPropId={selectedPropId}
          onSelectProp={setSelectedPropId}
          isFullscreen
          onToggleFullscreen={onClose}
        />
      </div>
    </div>
  );
};
