interface ErrorMessageProps {
  message: string;
  onRetry?: () => void;
}

export function ErrorMessage({ message, onRetry }: ErrorMessageProps) {
  return (
    <div className="error-message">
      <p>Something went wrong: {message}</p>
      {onRetry && (
        <button onClick={onRetry} type="button">
          Retry
        </button>
      )}
    </div>
  );
}
