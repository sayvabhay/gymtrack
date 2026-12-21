const P = (d: string, fill = false) => (
  <svg viewBox="0 0 24 24" width="18" height="18" fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);
export const IScale = () => P('M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM8.5 9.5a5 5 0 0 1 7 0M12 12l1.5-2.5');
export const IDumbbell = () => P('M6.5 6.5v11M17.5 6.5v11M3.5 9.5v5M20.5 9.5v5M6.5 12h11');
export const ICup = () => P('M5 8h12v5a6 6 0 0 1-12 0zM17 9h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2M11 3v2M14 3v2');
export const ISun = () => P('M12 4v2M12 18v2M4 12h2M18 12h2M6.3 6.3l1.4 1.4M16.3 16.3l1.4 1.4M6.3 17.7l1.4-1.4M16.3 7.7l1.4-1.4M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z');
export const IPlate = () => P('M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z');
export const IApple = () => P('M12 7c-1.5-1.5-5-1.5-6 1.5s.5 8 3 10c1 .8 2 .5 3 0 1 .5 2 .8 3 0 2.5-2 4-7 3-10s-4.5-3-6-1.5zM12 7c0-2 1-3.5 3-4');
export const IMoon = () => P('M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5z');
export const IShoe = () => P('M3 16l1-6 4 1 2-3 3 2 2 4 5 1a1 1 0 0 1 1 1v1H3zM3 19h18');
export const IDrop = () => P('M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z');
export const ICheck = () => P('M5 12.5l4.5 4.5L19 7.5');
