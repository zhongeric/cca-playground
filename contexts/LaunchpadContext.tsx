"use client";

/**
 * LaunchpadContext - State management for launchpad configuration and visualization.
 *
 * Provides shared state between Configure and Visualize sections using React Context + useReducer.
 */

import { createContext, useContext, useReducer, ReactNode } from "react";
import { LaunchpadParameters } from "@/types/launchpad";

/**
 * State shape for the launchpad application.
 */
interface LaunchpadState {
  /** Current launchpad configuration, null if not yet configured */
  parameters: LaunchpadParameters | null;
  /** Current block number for visualization scrubber */
  currentBlock: bigint;
  /** Cached Ethereum current block number (fetched once on load) */
  ethereumCurrentBlock: bigint | null;
}

/**
 * Actions that can be dispatched to update the state.
 */
type LaunchpadAction =
  | { type: "SET_PARAMETERS"; payload: LaunchpadParameters }
  | { type: "SET_CURRENT_BLOCK"; payload: bigint }
  | { type: "SET_ETHEREUM_CURRENT_BLOCK"; payload: bigint }
  | { type: "RESET" };

/**
 * Context value shape including state and dispatch.
 */
interface LaunchpadContextValue {
  state: LaunchpadState;
  dispatch: React.Dispatch<LaunchpadAction>;
}

const LaunchpadContext = createContext<LaunchpadContextValue | undefined>(
  undefined,
);

/**
 * Initial state: no parameters, starting at block 0.
 */
const initialState: LaunchpadState = {
  parameters: null,
  currentBlock: 0n,
  ethereumCurrentBlock: null,
};

/**
 * Reducer function to handle state updates.
 */
function launchpadReducer(
  state: LaunchpadState,
  action: LaunchpadAction,
): LaunchpadState {
  switch (action.type) {
    case "SET_PARAMETERS":
      return {
        ...state,
        parameters: action.payload,
        // Reset current block to start block when parameters change
        currentBlock: action.payload.startBlock,
      };

    case "SET_CURRENT_BLOCK":
      return {
        ...state,
        currentBlock: action.payload,
      };

    case "SET_ETHEREUM_CURRENT_BLOCK":
      return {
        ...state,
        ethereumCurrentBlock: action.payload,
      };

    case "RESET":
      return initialState;

    default:
      return state;
  }
}

/**
 * Provider component that wraps the application and provides launchpad state.
 */
export function LaunchpadProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(launchpadReducer, initialState);

  return (
    <LaunchpadContext.Provider value={{ state, dispatch }}>
      {children}
    </LaunchpadContext.Provider>
  );
}

/**
 * Custom hook to access launchpad state and dispatch.
 * Must be used within a LaunchpadProvider.
 *
 * @throws Error if used outside of LaunchpadProvider
 * @returns LaunchpadContextValue with state and dispatch
 */
export function useLaunchpad(): LaunchpadContextValue {
  const context = useContext(LaunchpadContext);

  if (context === undefined) {
    throw new Error("useLaunchpad must be used within a LaunchpadProvider");
  }

  return context;
}
