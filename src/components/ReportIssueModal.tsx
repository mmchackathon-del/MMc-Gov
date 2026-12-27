import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react';
import { CheckCircle2, ImagePlus, Lock, Trash2 } from 'lucide-react';
import { BUTWAL_WARDS, REFERENCE_LANDMARKS } from '../data/wards';
import { useAuth } from '../context/AuthContext';
import type {
  CivicIssue,
  IssueCategory,
  Language,
  PageRoute,
  ReportIssueFormErrors,
} from '../types/civic';
import type { Translations } from '../i18n/translations';
import type { Phase3Translations } from '../i18n/phase3Translations';
import { createDemoIssue, validateIssueForm, validatePhotoFile } from '../utils/civicLogic';
import { ModalShell } from './ui/ModalShell';

type ReportableCategory = Exclude<IssueCategory, 'infrastructure'>;

interface ReportIssueModalProps {
  isOpen: boolean;
  lang: Language;
  t: Translations;
  t3: Phase3Translations;
  existingIssues: CivicIssue[];
  initialTitle?: string;
  initialCategory?: ReportableCategory;
  onClose: () => void;
  onNavigate: (route: PageRoute) => void;
  onIssueCreated: (issue: CivicIssue) => void;
  onTrackCreated: (issueId: string) => void;
  onViewCreatedOnMap: (issue: CivicIssue) => void;
}

const CATEGORY_OPTIONS: ReportableCategory[] = [
  'roads',
  'waste',
  'drainage',
  'water',
  'streetlights',
  'traffic',
];

export function ReportIssueModal({
  isOpen,
  lang,
  t,
  t3,
  existingIssues,
  initialTitle = '',
  initialCategory = 'roads',
  onClose,
  onNavigate,
  onIssueCreated,
  onTrackCreated,
  onViewCreatedOnMap,
}: ReportIssueModalProps) {
  const { status, role } = useAuth();
  const isAuthenticatedCitizenOrAdmin =
    status === 'authenticated' && (role === 'citizen' || role === 'admin');
  const [showDemoForm, setShowDemoForm] = useState(false);

  const [title, setTitle] = useState(initialTitle);
  const [category, setCategory] = useState<ReportableCategory>(initialCategory);
  const [ward, setWard] = useState<string>('4');
  const [landmark, setLandmark] = useState('');
  const [description, setDescription] = useState('');
  const [errors, setErrors] = useState<ReportIssueFormErrors>({});
  const [photoError, setPhotoError] = useState<'invalidType' | 'tooLarge' | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | undefined>(undefined);
  const [photoName, setPhotoName] = useState<string | undefined>(undefined);
  const [createdIssue, setCreatedIssue] = useState<CivicIssue | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle(initialTitle);
      setCategory(initialCategory);
      setErrors({});
      setPhotoError(null);
      setCreatedIssue(null);
      setShowDemoForm(false);
    }
  }, [isOpen, initialTitle, initialCategory]);

  const resetFormFields = () => {
    setTitle('');
    setCategory('roads');
    setWard('4');
    setLandmark('');
    setDescription('');
    setErrors({});
    setPhotoError(null);
    setPhotoPreviewUrl(undefined);
    setPhotoName(undefined);
    setCreatedIssue(null);
  };

  const handlePhotoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    setPhotoError(null);
    if (!file) return;

    const status = validatePhotoFile(file);
    if (status !== 'ok') {
      setPhotoError(status);
      event.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoPreviewUrl(reader.result);
        setPhotoName(file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const numericWard = Number.parseInt(ward, 10);
    const validationErrors = validateIssueForm({
      title,
      category,
      ward: Number.isNaN(numericWard) ? 0 : numericWard,
      landmark,
      description,
    });

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    const newIssue = createDemoIssue(
      {
        title,
        category,
        ward: numericWard,
        landmark,
        description,
      },
      existingIssues,
      photoPreviewUrl,
      photoName
    );
    onIssueCreated(newIssue);
    setCreatedIssue(newIssue);
  };

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={createdIssue ? t.reportModal.successTitle : t.reportModal.title}
      subtitle={createdIssue ? t.reportModal.successSubtitle : t.reportModal.subtitle}
      closeLabel={t.trackModal.closeBtn}
      maxWidthClass="max-w-2xl"
    >
      {createdIssue ? (
        <div className="space-y-5">
          <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-5 flex items-start gap-3.5">
            <CheckCircle2 className="w-6 h-6 text-[#047857] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-xs font-semibold text-[#065F46]">
                {t.reportModal.generatedIdLabel}
              </p>
              <p className="font-mono text-2xl sm:text-3xl font-bold text-[#0F1E33] tabular-nums mt-0.5">
                {createdIssue.id}
              </p>
              <p className="mt-2 text-sm text-[#064E3B] leading-relaxed">
                {createdIssue.title[lang]} · {t.map.wardLabel} {createdIssue.ward} ·{' '}
                {createdIssue.landmark[lang]}
              </p>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-3 leading-relaxed">
            {t.reportModal.successDemoNote}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={() => onTrackCreated(createdIssue.id)}
              className="flex-1 min-h-[48px] px-4 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg transition-colors cursor-pointer"
            >
              {t.reportModal.trackNewBtn}
            </button>
            <button
              type="button"
              onClick={() => onViewCreatedOnMap(createdIssue)}
              className="flex-1 min-h-[48px] px-4 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg transition-colors cursor-pointer"
            >
              {t.reportModal.viewOnMapBtn}
            </button>
            <button
              type="button"
              onClick={resetFormFields}
              className="min-h-[48px] px-4 text-sm font-semibold text-[#334155] hover:bg-[#F1F5F9] rounded-lg transition-colors cursor-pointer"
            >
              {t.reportModal.reportAnotherBtn}
            </button>
          </div>
        </div>
      ) : !showDemoForm ? (
        <div className="space-y-5">
          {isAuthenticatedCitizenOrAdmin ? (
            <div className="rounded-xl border border-[#A7F3D0] bg-[#ECFDF5] p-5 space-y-4">
              <p className="text-sm font-medium text-[#064E3B] leading-relaxed">
                {t3.reportModalAuthNotice.accountReadyBanner}
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onNavigate('complaint-new');
                }}
                className="w-full min-h-[48px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
              >
                {t3.reportModalAuthNotice.openFullFormBtn}
              </button>
            </div>
          ) : (
            <div className="rounded-xl border border-[#DCE2EA] bg-[#F8FAFC] p-5 space-y-4">
              <div className="flex items-start gap-3">
                <Lock className="w-5 h-5 text-[#0F1E33] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-base font-bold text-[#0F1E33]">
                    {t3.reportModalAuthNotice.title}
                  </h3>
                  <p className="mt-1 text-sm text-[#526071] leading-relaxed">
                    {t3.reportModalAuthNotice.body}
                  </p>
                </div>
              </div>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('login');
                  }}
                  className="flex-1 min-h-[46px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
                >
                  {t3.reportModalAuthNotice.signInBtn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onNavigate('register');
                  }}
                  className="flex-1 min-h-[46px] px-5 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
                >
                  {t3.reportModalAuthNotice.registerBtn}
                </button>
              </div>
            </div>
          )}

          <div className="pt-2 border-t border-[#EEF2F6] flex flex-wrap items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowDemoForm(true)}
              className="text-xs font-semibold text-[#334155] hover:text-[#0F1E33] hover:underline cursor-pointer min-h-[36px]"
            >
              {t3.reportModalAuthNotice.tryDemoBtn}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-xs font-semibold text-[#526071] hover:text-[#0F1E33] cursor-pointer min-h-[36px]"
            >
              {t.reportModal.cancel}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-3.5 py-2.5">
            <span className="leading-relaxed">{t.reportModal.demoDisclaimer}</span>
            <button
              type="button"
              onClick={() => setShowDemoForm(false)}
              className="font-semibold underline text-[#0F1E33] cursor-pointer"
            >
              {t3.reportModalAuthNotice.demoToggleBack}
            </button>
          </div>

          {/* Issue Title */}
          <div>
            <label
              htmlFor="report-title"
              className="block text-sm font-semibold text-[#0F1E33] mb-1.5"
            >
              {t.reportModal.titleLabel} <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="report-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder={t.reportModal.titlePlaceholder}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'report-title-error' : undefined}
              className={`w-full min-h-[44px] px-3.5 text-sm rounded-lg border bg-white text-[#0F172A] placeholder:text-[#64748B] outline-none ${
                errors.title
                  ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                  : 'border-[#CBD5E1] focus:border-[#0F1E33]'
              }`}
            />
            {errors.title && (
              <p id="report-title-error" role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {errors.title === 'required'
                  ? t.reportModal.errors.titleRequired
                  : t.reportModal.errors.titleTooShort}
              </p>
            )}
          </div>

          {/* Category + Ward */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="report-category"
                className="block text-sm font-semibold text-[#0F1E33] mb-1.5"
              >
                {t.reportModal.categoryLabel} <span className="text-[#B91C1C]">*</span>
              </label>
              <select
                id="report-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ReportableCategory)}
                className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="report-ward"
                className="block text-sm font-semibold text-[#0F1E33] mb-1.5"
              >
                {t.reportModal.wardLabel} <span className="text-[#B91C1C]">*</span>
              </label>
              <select
                id="report-ward"
                value={ward}
                onChange={(e) => {
                  setWard(e.target.value);
                  if (errors.ward) setErrors((prev) => ({ ...prev, ward: undefined }));
                }}
                aria-invalid={Boolean(errors.ward)}
                className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
              >
                <option value="">{t.reportModal.wardPlaceholder}</option>
                {BUTWAL_WARDS.map((w) => (
                  <option key={w.number} value={String(w.number)}>
                    {w.label[lang]} — {w.areaHint[lang]}
                  </option>
                ))}
              </select>
              {errors.ward && (
                <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                  {t.reportModal.errors.wardInvalid}
                </p>
              )}
            </div>
          </div>

          {/* Landmark */}
          <div>
            <label
              htmlFor="report-landmark"
              className="block text-sm font-semibold text-[#0F1E33] mb-1.5"
            >
              {t.reportModal.landmarkLabel} <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="report-landmark"
              type="text"
              value={landmark}
              onChange={(e) => {
                setLandmark(e.target.value);
                if (errors.landmark) setErrors((prev) => ({ ...prev, landmark: undefined }));
              }}
              placeholder={t.reportModal.landmarkPlaceholder}
              aria-invalid={Boolean(errors.landmark)}
              aria-describedby={errors.landmark ? 'report-landmark-error' : undefined}
              className={`w-full min-h-[44px] px-3.5 text-sm rounded-lg border bg-white text-[#0F172A] placeholder:text-[#64748B] outline-none ${
                errors.landmark
                  ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                  : 'border-[#CBD5E1] focus:border-[#0F1E33]'
              }`}
            />
            {errors.landmark && (
              <p
                id="report-landmark-error"
                role="alert"
                className="mt-1 text-xs font-medium text-[#B91C1C]"
              >
                {t.reportModal.errors.landmarkRequired}
              </p>
            )}

            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-[#526071] mr-1">
                {t.reportModal.quickLandmarksLabel}
              </span>
              {REFERENCE_LANDMARKS.map((lm) => (
                <button
                  key={lm.id}
                  type="button"
                  onClick={() => {
                    setLandmark(lm.name[lang]);
                    if (errors.landmark) setErrors((prev) => ({ ...prev, landmark: undefined }));
                  }}
                  className="text-xs font-medium text-[#334155] bg-[#F1F5F9] hover:bg-[#E2E8F0] border border-[#DCE2EA] rounded px-2 py-1 min-h-[30px] cursor-pointer"
                >
                  {lm.name[lang]}
                </button>
              ))}
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="report-description"
              className="block text-sm font-semibold text-[#0F1E33] mb-1.5"
            >
              {t.reportModal.descriptionLabel} <span className="text-[#B91C1C]">*</span>
            </label>
            <textarea
              id="report-description"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              placeholder={t.reportModal.descriptionPlaceholder}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'report-desc-error' : undefined}
              className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-[#0F172A] placeholder:text-[#64748B] outline-none resize-y ${
                errors.description
                  ? 'border-[#B91C1C] focus:border-[#B91C1C]'
                  : 'border-[#CBD5E1] focus:border-[#0F1E33]'
              }`}
            />
            {errors.description && (
              <p
                id="report-desc-error"
                role="alert"
                className="mt-1 text-xs font-medium text-[#B91C1C]"
              >
                {errors.description === 'required'
                  ? t.reportModal.errors.descriptionRequired
                  : t.reportModal.errors.descriptionTooShort}
              </p>
            )}
          </div>

          {/* Optional Local Photo Preview */}
          <div className="pt-1">
            <label
              htmlFor="report-photo"
              className="block text-sm font-semibold text-[#0F1E33] mb-1"
            >
              {t.reportModal.photoLabel}
            </label>
            <p className="text-xs text-[#526071] mb-2">{t.reportModal.photoHint}</p>

            {photoPreviewUrl ? (
              <div className="flex items-center gap-3 p-2.5 rounded-lg border border-[#DCE2EA] bg-[#F8FAFC]">
                <img
                  src={photoPreviewUrl}
                  alt={photoName ?? 'Selected preview'}
                  className="w-16 h-16 rounded object-cover border border-[#DCE2EA] shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[#0F1E33] truncate">{photoName}</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setPhotoPreviewUrl(undefined);
                    setPhotoName(undefined);
                  }}
                  aria-label={t.reportModal.removePhoto}
                  className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <label
                htmlFor="report-photo"
                className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-dashed border-[#94A3B8] hover:border-[#0F1E33] bg-[#F8FAFC] text-sm font-medium text-[#334155] cursor-pointer"
              >
                <ImagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.reportModal.photoLabel}</span>
                <input
                  id="report-photo"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoChange}
                  className="sr-only"
                />
              </label>
            )}
            {photoError && (
              <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {photoError === 'invalidType'
                  ? t.reportModal.errors.photoInvalidType
                  : t.reportModal.errors.photoTooLarge}
              </p>
            )}
          </div>

          {/* Actions */}
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-3 border-t border-[#EEF2F6]">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[48px] px-5 text-sm font-semibold text-[#334155] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg transition-colors cursor-pointer"
            >
              {t.reportModal.cancel}
            </button>
            <button
              type="submit"
              className="min-h-[48px] px-6 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg transition-colors cursor-pointer"
            >
              {t.reportModal.submit}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}
