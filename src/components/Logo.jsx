export default function Logo({ inverted = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  return (
    <div className="flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
          inverted ? 'bg-white/15 ring-1 ring-white/25' : 'bg-field'
        }`}
      >
        <svg viewBox="0 0 64 64" fill="none" className="w-7 h-7">
          <path d="M12 46C20 40 44 40 52 46" stroke="#F2BE5C" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M16 53C24 48.5 40 48.5 48 53" stroke="#EAB85E" strokeWidth="2.8" strokeLinecap="round" opacity="0.75" />
          <path d="M32 42V19" stroke="#FAF8F3" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M32 29C25 29 20 24.5 19 17C25.5 17 31 20.5 32 29Z" fill="#82D6A3" />
          <path d="M32 24C39 24 44 19.5 45 12C38.5 12 33 15.5 32 24Z" fill="#F2BE5C" />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={`font-display font-extrabold tracking-tight ${
            size === 'sm' ? 'text-base' : 'text-lg'
          } ${inverted ? 'text-white' : 'text-soil'}`}
        >
          Kisan<span className={inverted ? 'text-harvest-light' : 'text-sprout'}>Setu</span>
        </div>
        <div
          className={`text-[11px] font-medium -mt-0.5 ${
            inverted ? 'text-white/75' : 'text-moss'
          }`}
        >
          किसानसेतू · Market linkages
        </div>
      </div>
    </div>
  );
}
