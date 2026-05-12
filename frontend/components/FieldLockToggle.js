'use client';

/**
 * FieldLockToggle Component
 * 
 * Mobile-friendly lock icon that admins can click to lock/unlock a field
 * Locked fields are hidden from non-admin users in the public view
 */
export default function FieldLockToggle({ isLocked, onChange, fieldName }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!isLocked)}
      className={`inline-flex items-center justify-center p-1.5 rounded transition-all ${
        isLocked
          ? 'bg-red-100 text-red-600 hover:bg-red-200'
          : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
      }`}
      title={isLocked ? `${fieldName} is locked (hidden from guests)` : `${fieldName} is visible to all users`}
      aria-label={`Toggle lock for ${fieldName}`}
    >
      {isLocked ? (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 1C5.383 1 0 5.383 0 12s5.383 11 12 11 12-5.383 12-12S18.617 1 12 1zm0 2c5.514 0 10 4.486 10 10s-4.486 10-10 10-10-4.486-10-10 4.486-10 10-10zm3.5 8h-1v-3c0-1.381-1.119-2.5-2.5-2.5s-2.5 1.119-2.5 2.5v3h-1c-.828 0-1.5.672-1.5 1.5v4c0 .828.672 1.5 1.5 1.5h7c.828 0 1.5-.672 1.5-1.5v-4c0-.828-.672-1.5-1.5-1.5z" />
        </svg>
      ) : (
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 1C5.383 1 0 5.383 0 12s5.383 11 12 11 12-5.383 12-12S18.617 1 12 1zm0 2c5.514 0 10 4.486 10 10s-4.486 10-10 10-10-4.486-10-10 4.486-10 10-10zm3.5 8h-1v-3c0-1.381-1.119-2.5-2.5-2.5s-2.5 1.119-2.5 2.5v3h-1c-.828 0-1.5.672-1.5 1.5v4c0 .828.672 1.5 1.5 1.5h7c.828 0 1.5-.672 1.5-1.5v-4c0-.828-.672-1.5-1.5-1.5z" />
        </svg>
      )}
    </button>
  );
}
