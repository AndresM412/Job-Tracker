import { useEffect, useState } from "react";

type ConfirmDeleteAccountModalProps = {
  userEmail: string;
  isDeleting: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
};

const CONFIRMATION_KEYWORD = "DELETE";

export function ConfirmDeleteAccountModal({
  userEmail,
  isDeleting,
  error,
  onConfirm,
  onCancel,
}: ConfirmDeleteAccountModalProps) {
  const [typedKeyword, setTypedKeyword] = useState("");

  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !isDeleting) {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = originalOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isDeleting, onCancel]);

  const canConfirm = typedKeyword.trim() === CONFIRMATION_KEYWORD && !isDeleting;

  return (
    <div
      data-testid="confirm-delete-account-backdrop"
      className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
      onClick={() => {
        if (!isDeleting) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-account-title"
        aria-describedby="confirm-delete-account-description"
        data-testid="confirm-delete-account-modal"
        className="bg-surface-container-low border border-error/40 rounded-2xl p-6 max-w-md w-full shadow-2xl shadow-black/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3.5 mb-4">
          <div className="p-2.5 rounded-xl bg-error-container/20 text-error border border-error/30 shrink-0">
            <span className="material-symbols-outlined text-[22px]" aria-hidden="true">
              warning
            </span>
          </div>
          <div>
            <h2
              id="confirm-delete-account-title"
              className="font-bold text-lg text-on-surface"
            >
              Delete account permanently?
            </h2>
            <p
              id="confirm-delete-account-description"
              className="text-on-surface-variant text-sm mt-1"
            >
              All data for <span className="text-on-surface font-semibold">{userEmail}</span>—including
              your applications, notes, and stage timelines—will be permanently deleted. This cannot be undone.
            </p>
          </div>
        </div>

        <div className="space-y-2 mt-4">
          <label
            htmlFor="delete-account-confirm-input"
            className="block text-xs font-medium text-on-surface-variant"
          >
            Type <span className="font-mono font-bold text-error">{CONFIRMATION_KEYWORD}</span> to confirm:
          </label>
          <input
            id="delete-account-confirm-input"
            data-testid="delete-account-confirm-input"
            type="text"
            value={typedKeyword}
            onChange={(e) => setTypedKeyword(e.target.value)}
            placeholder={CONFIRMATION_KEYWORD}
            disabled={isDeleting}
            className="w-full px-3.5 py-2 rounded-xl bg-surface-container-lowest border border-outline-variant/40 text-sm text-on-surface font-mono focus:outline-none focus:border-error"
          />
        </div>

        {error && (
          <p
            data-testid="delete-account-modal-error"
            className="text-xs text-error mt-3 bg-error-container/15 border border-error/30 rounded-lg px-3 py-2"
          >
            {error}
          </p>
        )}

        <div className="flex justify-end gap-2.5 mt-6 pt-3 border-t border-outline-variant/20">
          <button
            type="button"
            data-testid="cancel-delete-account-btn"
            onClick={onCancel}
            disabled={isDeleting}
            className="cursor-pointer inline-flex items-center justify-center px-4 py-2 rounded-xl border border-outline-variant/40 bg-surface-container-high/60 text-on-surface-variant hover:text-on-surface hover:bg-surface-container text-xs font-semibold active:scale-95 transition-all duration-150 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            data-testid="confirm-delete-account-btn"
            onClick={onConfirm}
            disabled={!canConfirm}
            className="cursor-pointer inline-flex items-center justify-center px-4 py-2 rounded-xl bg-error text-on-error hover:bg-error/90 text-xs font-semibold active:scale-95 transition-all duration-150 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {isDeleting ? "Deleting..." : "Delete Account"}
          </button>
        </div>
      </div>
    </div>
  );
}
