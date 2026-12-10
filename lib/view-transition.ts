type ViewTransitionDocument = Document & {
  startViewTransition?: (callback: () => void | Promise<void>) => {
    finished: Promise<void>;
    ready: Promise<void>;
    updateCallbackDone: Promise<void>;
    skipTransition: () => void;
  };
};

export function supportsViewTransition(): boolean {
  if (typeof document === "undefined") return false;
  return typeof (document as ViewTransitionDocument).startViewTransition === "function";
}

/**
 * Run `update` inside a document view transition when supported, otherwise run
 * it directly. Returns a promise that resolves when the update has completed.
 * Never throws on unsupported browsers.
 */
export function viewTransition(update: () => void | Promise<void>): Promise<void> {
  if (typeof document === "undefined") {
    return Promise.resolve(update());
  }

  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return Promise.resolve(update());
  }

  const doc = document as ViewTransitionDocument;
  if (typeof doc.startViewTransition !== "function") {
    return Promise.resolve(update());
  }

  try {
    const transition = doc.startViewTransition(update);
    return transition.finished.catch(() => undefined);
  } catch {
    return Promise.resolve(update());
  }
}
