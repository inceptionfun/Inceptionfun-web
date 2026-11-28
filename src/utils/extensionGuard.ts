export interface ExtensionErrorDetails {
  message?: unknown;
  filename?: unknown;
  stack?: unknown;
}

/**
 * Identifies uncaught errors / promise rejections originating from third-party
 * browser extensions (such as MetaMask inpage.js failing inside sandboxed iframes)
 * rather than application code.
 */
export function isExternalExtensionError(details: ExtensionErrorDetails): boolean {
  const filename = typeof details.filename === 'string' ? details.filename : '';
  const stack = typeof details.stack === 'string' ? details.stack : '';
  const message = typeof details.message === 'string' ? details.message : '';
  const combined = `${filename}\n${stack}\n${message}`;

  return (
    combined.includes('chrome-extension://') ||
    combined.includes('moz-extension://') ||
    combined.includes('safari-extension://') ||
    combined.includes('Failed to connect to MetaMask')
  );
}

/**
 * Installs capture-phase listeners so external wallet/browser extension errors
 * cannot trigger unhandled runtime overlays while preserving all app errors.
 */
export function installExtensionErrorGuard(target: Window = window): () => void {
  const onError = (event: ErrorEvent) => {
    const err = event.error as { message?: unknown; stack?: unknown } | undefined;
    if (
      isExternalExtensionError({
        message: event.message ?? err?.message,
        filename: event.filename,
        stack: err?.stack,
      })
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  const onRejection = (event: PromiseRejectionEvent) => {
    const reason = event.reason as
      | string
      | { message?: unknown; stack?: unknown }
      | undefined;
    const message = typeof reason === 'string' ? reason : reason?.message;
    const stack = typeof reason === 'object' && reason !== null ? reason.stack : '';
    if (isExternalExtensionError({ message, stack })) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  };

  target.addEventListener('error', onError, true);
  target.addEventListener('unhandledrejection', onRejection, true);

  return () => {
    target.removeEventListener('error', onError, true);
    target.removeEventListener('unhandledrejection', onRejection, true);
  };
}
