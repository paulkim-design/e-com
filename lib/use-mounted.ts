import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// False during SSR and hydration, true afterwards. Guards UI that reads
// browser storage (account, chat) so server and client markup match.
export function useMounted() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
