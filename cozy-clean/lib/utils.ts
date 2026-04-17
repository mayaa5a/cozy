/**
 * Format a number as a dollar price string.
 * e.g. 2400 → "$2,400"
 */
export function formatPrice(amount: number): string {
  return `$${amount.toLocaleString('en-US')}`;
}

/**
 * Format a price per month string.
 * e.g. 2400 → "$2,400/mo"
 */
export function formatPricePerMonth(amount: number): string {
  return `${formatPrice(amount)}/mo`;
}

/**
 * Format an ISO date string to a human-readable short date.
 * e.g. "2025-04-01" → "Apr 1"
 */
export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

/**
 * Format an ISO date string to a full date.
 * e.g. "2025-04-01" → "April 1, 2025"
 */
export function formatFullDate(isoDate: string): string {
  const date = new Date(isoDate);
  return date.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

/**
 * Format availability range.
 * e.g. "Available Apr 1 – Jul 31"
 */
export function formatAvailability(from: string, until: string): string {
  return `Available ${formatShortDate(from)} – ${formatShortDate(until)}`;
}

/**
 * Format a timestamp as relative time.
 * e.g. "2h ago", "3d ago", "just now"
 */
export function formatRelativeTime(isoDate: string): string {
  const now = new Date();
  const date = new Date(isoDate);
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays < 7) return `${diffDays}d ago`;
  return formatShortDate(isoDate);
}

/**
 * Truncate text to a given length with ellipsis.
 */
export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trimEnd() + '…';
}

/**
 * Get initials from a name for avatar fallback.
 * e.g. "Maya Johnson" → "MJ"
 */
export function getInitials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join('');
}

/**
 * Capitalize first letter of a string.
 */
export function capitalize(str: string): string {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Generate a unique filename for uploads.
 */
export function generateFilename(prefix = 'img'): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`;
}

/**
 * Check if two arrays have any overlapping elements.
 */
export function hasOverlap<T>(a: T[], b: T[]): boolean {
  const setA = new Set(a);
  return b.some((item) => setA.has(item));
}
