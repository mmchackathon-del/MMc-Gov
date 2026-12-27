import {
  lazy,
  Suspense,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
} from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  ImagePlus,
  Loader2,
  Trash2,
} from 'lucide-react';
import { BUTWAL_WARDS } from '../../data/wards';
import { useAuth } from '../../context/AuthContext';
import { createComplaintWithAttachments } from '../../services/complaintService';
import type { IssueCategory, Language, PageRoute } from '../../types/civic';
import type { ComplaintRecord, ComplaintSubmissionErrors } from '../../types/phase3';
import type { Translations } from '../../i18n/translations';
import type { Phase3Translations } from '../../i18n/phase3Translations';
import {
  MAX_ATTACHMENTS_PER_COMPLAINT,
  validateAttachmentFile,
  validateComplaintSubmission,
} from '../../utils/complaintLogic';

const LazyCoordinatePickerMap = lazy(() =>
  import('../../components/auth/CoordinatePickerMap').then((mod) => ({
    default: mod.CoordinatePickerMap,
  }))
);

interface SubmitComplaintPageProps {
  lang: Language;
  t: Translations;
  t3: Phase3Translations;
  onNavigate: (route: PageRoute) => void;
  onOpenComplaint: (trackingId: string) => void;
}

const CATEGORIES: IssueCategory[] = [
  'roads',
  'waste',
  'drainage',
  'water',
  'streetlights',
  'traffic',
  'infrastructure',
];

interface SelectedPhoto {
  id: string;
  file: File;
  previewUrl: string;
}

export function SubmitComplaintPage({
  lang,
  t,
  t3,
  onNavigate,
  onOpenComplaint,
}: SubmitComplaintPageProps) {
  const { profile } = useAuth();
  const inFlightRef = useRef(false);

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<IssueCategory>('roads');
  const [ward, setWard] = useState('4');
  const [locationDescription, setLocationDescription] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [photos, setPhotos] = useState<SelectedPhoto[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [errors, setErrors] = useState<ComplaintSubmissionErrors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);

  const [createdRecord, setCreatedRecord] = useState<ComplaintRecord | null>(null);
  const [partialFailures, setPartialFailures] = useState<string[]>([]);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    setPhotoError(null);
    const list = e.target.files;
    if (!list || list.length === 0) return;

    const incoming = Array.from(list);
    if (photos.length + incoming.length > MAX_ATTACHMENTS_PER_COMPLAINT) {
      setPhotoError(t3.complaintForm.errors.photoLimit);
      e.target.value = '';
      return;
    }

    const accepted: SelectedPhoto[] = [];
    for (const file of incoming) {
      const check = validateAttachmentFile(file);
      if (check === 'invalidType') {
        setPhotoError(t3.complaintForm.errors.photoInvalidType);
        e.target.value = '';
        return;
      }
      if (check === 'tooLarge') {
        setPhotoError(t3.complaintForm.errors.photoTooLarge);
        e.target.value = '';
        return;
      }
      if (check === 'empty') {
        setPhotoError(t3.complaintForm.errors.photoEmpty);
        e.target.value = '';
        return;
      }
      accepted.push({
        id: crypto.randomUUID(),
        file,
        previewUrl: URL.createObjectURL(file),
      });
    }

    setPhotos((prev) => [...prev, ...accepted]);
    e.target.value = '';
  };

  const removePhoto = (id: string) => {
    setPhotos((prev) => {
      const match = prev.find((p) => p.id === id);
      if (match) URL.revokeObjectURL(match.previewUrl);
      return prev.filter((p) => p.id !== id);
    });
  };

  const resetForm = () => {
    photos.forEach((p) => URL.revokeObjectURL(p.previewUrl));
    setTitle('');
    setCategory('roads');
    setWard('4');
    setLocationDescription('');
    setDescription('');
    setLatitude(null);
    setLongitude(null);
    setPhotos([]);
    setPhotoError(null);
    setErrors({});
    setServerError(null);
    setCreatedRecord(null);
    setPartialFailures([]);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submitting || inFlightRef.current || !profile) return;
    setServerError(null);

    const wardNumber = Number.parseInt(ward, 10);
    const input = {
      title,
      category,
      ward_number: Number.isNaN(wardNumber) ? 0 : wardNumber,
      location_description: locationDescription,
      description,
      latitude,
      longitude,
    };

    const validationErrors = validateComplaintSubmission(input);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    inFlightRef.current = true;

    try {
      const res = await createComplaintWithAttachments(
        profile.id,
        input,
        photos.map((p) => p.file)
      );

      if (!res.ok || !res.data) {
        if (res.errorCode === 'unauthorized') {
          setServerError(t3.complaintForm.errors.unauthorized);
        } else if (res.errorCode === 'network') {
          setServerError(t3.complaintForm.errors.network);
        } else {
          setServerError(t3.complaintForm.errors.submitFailed);
        }
        return;
      }

      setCreatedRecord(res.data);
      setPartialFailures(res.partialUploadFailures ?? []);
    } finally {
      setSubmitting(false);
      inFlightRef.current = false;
    }
  };

  if (createdRecord) {
    return (
      <section className="max-w-2xl mx-auto px-4 py-10 sm:py-14">
        <div className="bg-white border border-[#A7F3D0] rounded-xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-start gap-3.5">
            <CheckCircle2 className="w-7 h-7 text-[#047857] shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#0F1E33]">
                {t3.complaintForm.successTitle}
              </h1>
              <p className="mt-1 text-sm text-[#526071]">{t3.complaintForm.successSubtitle}</p>
            </div>
          </div>

          <div className="rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-5">
            <p className="text-xs font-semibold text-[#065F46]">
              {t3.complaintForm.generatedIdLabel}
            </p>
            <p className="mt-1 font-mono text-2xl sm:text-3xl font-bold text-[#0F1E33] tabular-nums">
              {createdRecord.tracking_id}
            </p>
            <p className="mt-2 text-sm text-[#064E3B]">
              {createdRecord.title} · {t3.dashboard.wardPrefix} {createdRecord.ward_number}
            </p>
          </div>

          {partialFailures.length > 0 && (
            <div
              role="alert"
              className="rounded-lg bg-[#FFFBEB] border border-[#FDE68A] p-3.5 text-xs text-[#78350F]"
            >
              <p className="font-semibold">{t3.complaintForm.partialUploadWarning}</p>
              <p className="mt-1">{partialFailures.join(', ')}</p>
            </div>
          )}

          <p className="text-xs text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-2.5">
            {t3.complaintForm.disclaimer}
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-1">
            <button
              type="button"
              onClick={() => onOpenComplaint(createdRecord.tracking_id)}
              className="flex-1 min-h-[46px] px-5 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] rounded-lg cursor-pointer"
            >
              {t3.complaintForm.viewDetailsBtn}
            </button>
            <button
              type="button"
              onClick={resetForm}
              className="min-h-[46px] px-5 text-sm font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
            >
              {t3.complaintForm.submitAnotherBtn}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
      <button
        type="button"
        onClick={() => onNavigate('dashboard')}
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#334155] hover:text-[#0F1E33] mb-4 cursor-pointer min-h-[36px]"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t3.complaintForm.backToDashboard}</span>
      </button>

      <div className="bg-white border border-[#DCE2EA] rounded-xl p-6 sm:p-8 shadow-sm">
        <h1 className="font-display text-2xl font-extrabold text-[#0F1E33] tracking-tight">
          {t3.complaintForm.pageTitle}
        </h1>
        <p className="mt-2 text-sm text-[#526071] leading-relaxed">
          {t3.complaintForm.pageSubtitle}
        </p>

        <p className="mt-4 text-xs sm:text-sm text-[#78350F] bg-[#FFFBEB] border border-[#FDE68A] rounded-lg px-4 py-3 leading-relaxed">
          {t3.complaintForm.disclaimer}
        </p>

        {serverError && (
          <div
            role="alert"
            className="mt-5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] p-3.5 text-xs sm:text-sm font-medium text-[#991B1B] flex items-start gap-2"
          >
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B91C1C]" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
          <div>
            <label htmlFor="cf-title" className="block text-sm font-semibold text-[#0F1E33] mb-1.5">
              {t3.complaintForm.titleLabel} <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="cf-title"
              type="text"
              maxLength={160}
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
              }}
              placeholder={t3.complaintForm.titlePlaceholder}
              aria-invalid={Boolean(errors.title)}
              className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
            />
            {errors.title && (
              <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {errors.title === 'required'
                  ? t3.complaintForm.errors.titleRequired
                  : errors.title === 'tooShort'
                    ? t3.complaintForm.errors.titleTooShort
                    : t3.complaintForm.errors.titleTooLong}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cf-category"
                className="block text-sm font-semibold text-[#0F1E33] mb-1.5"
              >
                {t3.complaintForm.categoryLabel} <span className="text-[#B91C1C]">*</span>
              </label>
              <select
                id="cf-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as IssueCategory)}
                className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {t.categories[cat]}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="cf-ward" className="block text-sm font-semibold text-[#0F1E33] mb-1.5">
                {t3.complaintForm.wardLabel} <span className="text-[#B91C1C]">*</span>
              </label>
              <select
                id="cf-ward"
                value={ward}
                onChange={(e) => {
                  setWard(e.target.value);
                  if (errors.ward_number) setErrors((p) => ({ ...p, ward_number: undefined }));
                }}
                aria-invalid={Boolean(errors.ward_number)}
                className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
              >
                <option value="">{t3.complaintForm.wardPlaceholder}</option>
                {BUTWAL_WARDS.map((w) => (
                  <option key={w.number} value={String(w.number)}>
                    {w.label[lang]} — {w.areaHint[lang]}
                  </option>
                ))}
              </select>
              {errors.ward_number && (
                <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                  {t3.complaintForm.errors.wardInvalid}
                </p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="cf-location"
              className="block text-sm font-semibold text-[#0F1E33] mb-1.5"
            >
              {t3.complaintForm.locationLabel} <span className="text-[#B91C1C]">*</span>
            </label>
            <input
              id="cf-location"
              type="text"
              maxLength={240}
              value={locationDescription}
              onChange={(e) => {
                setLocationDescription(e.target.value);
                if (errors.location_description) {
                  setErrors((p) => ({ ...p, location_description: undefined }));
                }
              }}
              placeholder={t3.complaintForm.locationPlaceholder}
              aria-invalid={Boolean(errors.location_description)}
              className="w-full min-h-[44px] px-3.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none"
            />
            {errors.location_description && (
              <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {errors.location_description === 'required'
                  ? t3.complaintForm.errors.locationRequired
                  : t3.complaintForm.errors.locationTooShort}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="cf-desc" className="block text-sm font-semibold text-[#0F1E33] mb-1.5">
              {t3.complaintForm.descriptionLabel} <span className="text-[#B91C1C]">*</span>
            </label>
            <textarea
              id="cf-desc"
              rows={4}
              maxLength={3000}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((p) => ({ ...p, description: undefined }));
              }}
              placeholder={t3.complaintForm.descriptionPlaceholder}
              aria-invalid={Boolean(errors.description)}
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[#CBD5E1] focus:border-[#0F1E33] bg-white text-[#0F172A] outline-none resize-y"
            />
            {errors.description && (
              <p role="alert" className="mt-1 text-xs font-medium text-[#B91C1C]">
                {errors.description === 'required'
                  ? t3.complaintForm.errors.descriptionRequired
                  : errors.description === 'tooShort'
                    ? t3.complaintForm.errors.descriptionTooShort
                    : t3.complaintForm.errors.descriptionTooLong}
              </p>
            )}
          </div>

          {/* Optional Map Pin */}
          <div className="border border-[#DCE2EA] rounded-xl p-4 bg-[#F8FAFC] space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-sm font-semibold text-[#0F1E33]">{t3.complaintForm.coordsTitle}</p>
                <p className="text-xs text-[#526071]">{t3.complaintForm.coordsHint}</p>
              </div>
              <button
                type="button"
                onClick={() => setShowMapPicker((p) => !p)}
                className="min-h-[38px] px-3 text-xs font-semibold text-[#0F1E33] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
              >
                {showMapPicker ? t3.complaintForm.cancelBtn : t3.complaintForm.coordsTitle}
              </button>
            </div>
            {latitude !== null && longitude !== null && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#0F1E33] bg-white border border-[#DCE2EA] rounded-lg px-3 py-2">
                <span>
                  {t3.complaintForm.selectedCoordsLabel}: {latitude}, {longitude}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setLatitude(null);
                    setLongitude(null);
                  }}
                  className="font-sans font-semibold text-[#B91C1C] hover:underline cursor-pointer"
                >
                  {t3.complaintForm.clearPinBtn}
                </button>
              </div>
            )}
            {showMapPicker && (
              <Suspense
                fallback={
                  <div className="h-56 rounded-lg bg-[#E2E8F0] flex items-center justify-center text-xs text-[#526071]">
                    <Loader2 className="w-5 h-5 animate-spin mr-2" aria-hidden="true" />
                  </div>
                }
              >
                <LazyCoordinatePickerMap
                  latitude={latitude}
                  longitude={longitude}
                  onChange={(lat, lng) => {
                    setLatitude(lat);
                    setLongitude(lng);
                    if (errors.coordinates) setErrors((p) => ({ ...p, coordinates: undefined }));
                  }}
                />
              </Suspense>
            )}
            {errors.coordinates && (
              <p role="alert" className="text-xs font-medium text-[#B91C1C]">
                {t3.complaintForm.errors.coordinatesInvalid}
              </p>
            )}
          </div>

          {/* Private Photo Uploads */}
          <div>
            <p className="text-sm font-semibold text-[#0F1E33]">{t3.complaintForm.photosLabel}</p>
            <p className="text-xs text-[#526071] mt-0.5 mb-2.5">{t3.complaintForm.photosHint}</p>

            <label
              htmlFor="cf-photos"
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-lg border border-dashed border-[#94A3B8] hover:border-[#0F1E33] bg-[#F8FAFC] text-sm font-medium text-[#334155] cursor-pointer"
            >
              <ImagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t3.complaintForm.photosLabel}</span>
              <input
                id="cf-photos"
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoChange}
                className="sr-only"
              />
            </label>

            {photoError && (
              <p role="alert" className="mt-2 text-xs font-medium text-[#B91C1C]">
                {photoError}
              </p>
            )}

            {photos.length > 0 && (
              <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {photos.map((photo) => (
                  <div
                    key={photo.id}
                    className="flex items-center gap-3 p-2.5 rounded-lg border border-[#DCE2EA] bg-[#F8FAFC]"
                  >
                    <img
                      src={photo.previewUrl}
                      alt={photo.file.name}
                      className="w-14 h-14 rounded object-cover border border-[#DCE2EA] shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-[#0F1E33] truncate">
                        {photo.file.name}
                      </p>
                      <p className="text-[11px] text-[#526071] tabular-nums">
                        {(photo.file.size / 1024).toFixed(0)} KB
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removePhoto(photo.id)}
                      aria-label={`${t3.complaintForm.removePhoto} ${photo.file.name}`}
                      className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-md text-[#B91C1C] hover:bg-[#FEF2F2] cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-4 border-t border-[#EEF2F6]">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="min-h-[48px] px-5 text-sm font-semibold text-[#334155] bg-white hover:bg-[#F1F5F9] border border-[#CBD5E1] rounded-lg cursor-pointer"
            >
              {t3.complaintForm.cancelBtn}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[48px] px-6 text-sm font-semibold text-white bg-[#0F1E33] hover:bg-[#192E4D] disabled:opacity-60 disabled:cursor-not-allowed rounded-lg inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>{submitting ? t3.complaintForm.submittingBtn : t3.complaintForm.submitBtn}</span>
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
