import { useI18n } from '../lib/i18n.jsx';

export default function LoadingScreen({ full = false }) {
  const { t } = useI18n();
  return (
    <div
      role="status"
      className={`flex flex-col items-center justify-center gap-3 ${full ? 'min-h-[70vh]' : 'py-16'}`}
    >
      <div className="w-10 h-10 rounded-full border-3 border-sand border-t-field animate-spin" />
      <span className="text-sm font-medium text-moss">{t('loading')}…</span>
    </div>
  );
}
