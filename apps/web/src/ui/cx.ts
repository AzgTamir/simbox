/** Joins the truthy class names: cx('item', isOpen && 'is-selected'). */
export const cx = (...names: (string | false | null | undefined)[]): string => names.filter(Boolean).join(' ');
