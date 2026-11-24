const booking = Object.freeze({ start:600, end:660 });
function check(start, duration, blocked) {
  if (!Number.isInteger(start) || start <= 540 || start > 1439) return 'START';
  if (!Number.isInteger(duration) || duration <= 0 || duration > 120 || start + duration > 1440) return 'DURATION';
  if (blocked) return 'BLOCKED';
  if (start < booking.end && start + duration > booking.start) return 'OVERLAP';
  return 'FREE';
}
