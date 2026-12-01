import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from "react";
import { useStrings } from "../../../theme/strings";
import Dialog, { type DialogVariant } from "./index";

export interface ShowDialogOptions {
  variant?: DialogVariant;
  title?: string;
  message: string;
  buttonText?: string;
  /** Runs after the dialog closes through its button or the back button. */
  onClose?: () => void;
  sticky?: boolean;
}

export interface ConfirmDialogOptions {
  variant?: DialogVariant;
  title?: string;
  message: string;
  /** Default `strings.confirm`. */
  confirmText?: string;
  /** Default `strings.cancel`. */
  cancelText?: string;
}

export interface DialogApi {
  /** Shows a message dialog. A new call replaces the one on screen. */
  show: (options: ShowDialogOptions) => void;
  /** Shows a two-button dialog. Resolves `true` for confirm, `false` for cancel or back. */
  confirm: (options: ConfirmDialogOptions) => Promise<boolean>;
  hide: () => void;
}

type State =
  | { kind: "message"; options: ShowDialogOptions }
  | { kind: "confirm"; options: ConfirmDialogOptions; resolve: (ok: boolean) => void }
  | null;

const DialogContext = createContext<DialogApi | null>(null);

/** Renders one app-wide `Dialog` and provides `useDialog()`. Place it inside `ThemeProvider`. */
export function DialogProvider({ children }: { children: React.ReactNode }) {
  const strings = useStrings();
  const [state, setState] = useState<State>(null);
  const stateRef = useRef<State>(null);
  stateRef.current = state;

  const hide = useCallback(() => {
    const current = stateRef.current;
    if (current?.kind === "confirm") current.resolve(false);
    setState(null);
  }, []);

  const show = useCallback((options: ShowDialogOptions) => {
    const current = stateRef.current;
    if (current?.kind === "confirm") current.resolve(false);
    setState({ kind: "message", options });
  }, []);

  const confirm = useCallback(
    (options: ConfirmDialogOptions) =>
      new Promise<boolean>((resolve) => {
        const current = stateRef.current;
        if (current?.kind === "confirm") current.resolve(false);
        setState({ kind: "confirm", options, resolve });
      }),
    [],
  );

  const api = useMemo<DialogApi>(() => ({ show, confirm, hide }), [show, confirm, hide]);

  const close = () => {
    const current = stateRef.current;
    setState(null);
    if (current?.kind === "message") current.options.onClose?.();
  };

  const finishConfirm = (ok: boolean) => {
    const current = stateRef.current;
    setState(null);
    if (current?.kind === "confirm") current.resolve(ok);
  };

  return (
    <DialogContext.Provider value={api}>
      {children}
      {state?.kind === "message" ? (
        <Dialog
          visible
          variant={state.options.variant}
          title={state.options.title}
          message={state.options.message}
          buttonText={state.options.buttonText}
          sticky={state.options.sticky}
          onClose={close}
        />
      ) : null}
      {state?.kind === "confirm" ? (
        <Dialog
          visible
          variant={state.options.variant ?? "warning"}
          title={state.options.title}
          message={state.options.message}
          buttonText={state.options.confirmText ?? strings.confirm}
          onClose={() => finishConfirm(true)}
          secondaryButtonText={state.options.cancelText ?? strings.cancel}
          onSecondary={() => finishConfirm(false)}
        />
      ) : null}
    </DialogContext.Provider>
  );
}

/** `show`, `confirm` and `hide` for the app-wide dialog. Needs `DialogProvider` above it. */
export function useDialog(): DialogApi {
  const api = useContext(DialogContext);
  if (!api) throw new Error("useDialog() needs a <DialogProvider> above it");
  return api;
}
