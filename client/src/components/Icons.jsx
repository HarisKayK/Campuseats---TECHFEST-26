const base = {
  width: 20, height: 20, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
  strokeWidth: 2, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true,
};
const make = (children) => (props) => <svg {...base} {...props}>{children}</svg>;

export const SearchIcon = make(<><circle cx="11" cy="11" r="7" /><path d="m21 21-4.3-4.3" /></>);
export const BagIcon = make(<><path d="M5.5 8h13l-1 12.5h-11L5.5 8z" /><path d="M9 8a3 3 0 0 1 6 0" /></>);
export const PlusIcon = make(<path d="M12 5v14M5 12h14" />);
export const CheckIcon = make(<path d="m5 13 4 4L19 7" />);
export const ArrowIcon = make(<path d="M5 12h14M13 6l6 6-6 6" />);
export const ClockIcon = make(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>);
export const FlameIcon = make(<path d="M12 3c.8 3.2 5 5.2 5 10a5 5 0 0 1-10 0c0-2 1-3.2 2-4 0 2 1 3 2 3 0-3-1-5 1-9z" />);
export const MenuIcon = make(<path d="M4 7h16M4 12h16M4 17h16" />);
export const CloseIcon = make(<path d="M6 6l12 12M18 6 6 18" />);
