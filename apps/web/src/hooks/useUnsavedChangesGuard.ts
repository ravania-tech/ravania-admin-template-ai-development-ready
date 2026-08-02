"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function isSameDocumentHashNavigation(
  currentHref: string,
  destinationHref: string,
) {
  const destination = new URL(destinationHref);
  const current = new URL(currentHref);
  return (
    destination.pathname === current.pathname &&
    destination.search === current.search &&
    destination.hash !== current.hash
  );
}

export function useUnsavedChangesGuard(dirty: boolean) {
  const [open, setOpen] = useState(false);
  const pendingAction = useRef<null | (() => void)>(null);
  const bypass = useRef(false);
  const currentURL = useRef("");

  const requestLeave = useCallback(
    (action: () => void) => {
      if (!dirty || bypass.current) {
        action();
        return;
      }
      pendingAction.current = action;
      setOpen(true);
    },
    [dirty],
  );

  const confirmLeave = useCallback(() => {
    bypass.current = true;
    setOpen(false);
    const action = pendingAction.current;
    pendingAction.current = null;
    action?.();
  }, []);

  const stay = useCallback(() => {
    pendingAction.current = null;
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!dirty) return;
    currentURL.current = window.location.href;

    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (bypass.current) return;
      event.preventDefault();
    };
    const click = (event: MouseEvent) => {
      if (bypass.current || event.defaultPrevented || event.button !== 0)
        return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
        return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest("a[href]");
      if (!(anchor instanceof HTMLAnchorElement)) return;
      if (
        anchor.target ||
        anchor.download ||
        anchor.href === currentURL.current
      )
        return;
      if (anchor.origin !== window.location.origin) return;
      if (isSameDocumentHashNavigation(currentURL.current, anchor.href)) {
        currentURL.current = anchor.href;
        return;
      }
      event.preventDefault();
      pendingAction.current = () => window.location.assign(anchor.href);
      setOpen(true);
    };
    const popState = () => {
      if (bypass.current) return;
      if (
        isSameDocumentHashNavigation(currentURL.current, window.location.href)
      ) {
        currentURL.current = window.location.href;
        return;
      }
      window.history.pushState(null, "", currentURL.current);
      pendingAction.current = () => {
        bypass.current = true;
        window.history.back();
      };
      setOpen(true);
    };

    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("click", click, true);
    window.addEventListener("popstate", popState);
    return () => {
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("click", click, true);
      window.removeEventListener("popstate", popState);
    };
  }, [dirty]);

  return { open, requestLeave, confirmLeave, stay };
}
