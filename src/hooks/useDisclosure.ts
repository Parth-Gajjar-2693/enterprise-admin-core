import { useState, useCallback } from 'react';

export interface UseDisclosureProps {
  defaultIsOpen?: boolean;
  onOpen?: () => void;
  onClose?: () => void;
}

export interface UseDisclosureReturn {
  isOpen: boolean;
  open: () => void;
  close: () => void;
  toggle: () => void;
  setIsOpen: (isOpen: boolean) => void;
}

/**
 * Hook for managing disclosure component states (Modals, Drawers, Menus, Accordions).
 */
export function useDisclosure({
  defaultIsOpen = false,
  onOpen,
  onClose,
}: UseDisclosureProps = {}): UseDisclosureReturn {
  const [isOpen, setIsOpenState] = useState<boolean>(defaultIsOpen);

  const open = useCallback(() => {
    setIsOpenState(true);
    onOpen?.();
  }, [onOpen]);

  const close = useCallback(() => {
    setIsOpenState(false);
    onClose?.();
  }, [onClose]);

  const toggle = useCallback(() => {
    setIsOpenState((prev) => {
      const next = !prev;
      if (next) {
        onOpen?.();
      } else {
        onClose?.();
      }
      return next;
    });
  }, [onOpen, onClose]);

  const setIsOpen = useCallback(
    (value: boolean) => {
      setIsOpenState(value);
      if (value) {
        onOpen?.();
      } else {
        onClose?.();
      }
    },
    [onOpen, onClose]
  );

  return {
    isOpen,
    open,
    close,
    toggle,
    setIsOpen,
  };
}
