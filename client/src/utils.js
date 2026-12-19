export const pkr = (n) => `Rs ${Number(n).toLocaleString('en-PK')}`;

// '13:30' -> '1:30 PM'
export function fmtTime(hhmm) {
  const [h, m] = hhmm.split(':').map(Number);
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h >= 12 ? 'PM' : 'AM'}`;
}

// Pickup slots every 15 minutes from 12:00 to 15:00
export const PICKUP_SLOTS = (() => {
  const slots = [];
  for (let mins = 12 * 60; mins <= 15 * 60; mins += 15) {
    const hhmm = `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
    slots.push({ value: hhmm, label: fmtTime(hhmm) });
  }
  return slots;
})();

export const fmtDate = (iso) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true });

export const STATUSES = ['Pending', 'Preparing', 'Ready', 'Collected'];
