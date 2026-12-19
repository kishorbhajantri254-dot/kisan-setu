export default function Logo({ inverted = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'h-9 w-9' : 'h-11 w-11';
  return (
    <div className="flex items-center gap-2.5 select-none group">
      <div
        className={`${iconSize} rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 ${
          inverted
            ? 'bg-white/14 ring-1 ring-white/25 backdrop-blur-sm'
            : 'bg-gradient-to-br from-field to-[#1B5741] shadow-md shadow-field/20'
        }`}
      >
        <svg viewBox="0 0 64 64" fill="none" className="w-7 h-7">
          <path d="M12 48C21 41 43 41 52 48" stroke="#F6C564" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M32 43V18" stroke="#FBF9F4" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M32 30C24.5 30 19.5 25 18.5 17C25.5 17 31 21 32 30Z" fill="#7CD9A6" />
          <path d="M32 24C39.5 24 44.5 19 45.5 11C38.5 11 33 15 32 24Z" fill="#F6C564" />
          <circle cx="32" cy="12.5" r="2.6" fill="#FBF9F4" />
        </svg>
      </div>
      <div className="leading-tight">
        <div
          className={`font-display font-extrabold tracking-tight ${
            size === 'sm' ? 'text-[17px]' : 'text-xl'
          } ${inverted ? 'text-white' : 'text-soil'}`}
        >
          Kisan<span className={inverted ? 'text-harvest-light' : 'text-harvest'}>Setu</span>
        </div>
        <div
          className={`text-[10.5px] font-semibold tracking-wide uppercase -mt-0.5 ${
            inverted ? 'text-white/75' : 'text-moss'
          }`}
        >
          किसानसेतू · Agri Bridge
        </div>
      </div>
    </div>
  );
}
