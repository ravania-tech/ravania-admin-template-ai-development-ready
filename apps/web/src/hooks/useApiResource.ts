"use client";

import { useEffect, useState } from "react";

type ResourceState<T> = {
  data: T | null;
  error: string;
  loading: boolean;
};

export function useApiResource<T>(
  load: () => Promise<T>,
  deps: unknown[] = [],
) {
  const [state, setState] = useState<ResourceState<T>>({
    data: null,
    error: "",
    loading: true,
  });

  useEffect(() => {
    let mounted = true;
    load()
      .then((data) => {
        if (mounted) {
          setState({ data, error: "", loading: false });
        }
      })
      .catch((caught) => {
        if (mounted) {
          setState({
            data: null,
            error:
              caught instanceof Error ? caught.message : "Unable to load data.",
            loading: false,
          });
        }
      });
    return () => {
      mounted = false;
    };
    // The caller owns dependency stability for load.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return state;
}
