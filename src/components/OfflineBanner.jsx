import { Icon } from './Icons';

export function OfflineBanner({ isOffline, message, onRetry }) {
  if (!isOffline && !message) return null;

  return (
    <div className="offline-banner" role="alert">
      <div className="offline-banner__content">
        <Icon name="wifi-off" size={20} />
        <span>
          {message ||
            'You are currently offline. Some items or messages may not update until you reconnect.'}
        </span>
      </div>
      {onRetry && (
        <button type="button" className="btn btn-outline offline-banner__btn" onClick={onRetry}>
          Retry
        </button>
      )}
    </div>
  );
}
