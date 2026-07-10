"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { IoMdClose } from "react-icons/io";

interface ModalProps {
  isOpen: boolean;
  onChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onChange,
  title,
  description,
  children,
}) => {
  return (
    <Dialog.Root open={isOpen} onOpenChange={onChange}>
      <Dialog.Portal>
        {/* OVERLAY */}
        <Dialog.Overlay
          className="fixed inset-0 bg-black/70 backdrop-blur-sm"
        />

        {/* CONTENT */}
        <Dialog.Content
          className="
            fixed top-1/2 left-1/2
            w-[92vw] max-w-md

            max-h-[85vh]
            overflow-y-auto

            -translate-x-1/2 -translate-y-1/2

            bg-neutral-800
            rounded-xl
            border border-neutral-700
            shadow-xl

            p-4 md:p-6

            focus:outline-none
          "
        >
          {/* CLOSE BUTTON */}
          <Dialog.Close asChild>
            <button
              className="
                absolute top-3 right-3
                h-8 w-8 flex items-center justify-center
                rounded-full
                text-neutral-400 hover:text-white
                transition
              "
              aria-label="Close"
            >
              <IoMdClose size={20} />
            </button>
          </Dialog.Close>

          {/* TITLE */}
          <Dialog.Title className="text-lg font-bold text-center mb-1">
            {title}
          </Dialog.Title>

          {/* DESCRIPTION */}
          {description && (
            <Dialog.Description className="text-sm text-center mb-4 text-neutral-400">
              {description}
            </Dialog.Description>
          )}

          {/* CONTENT */}
          <div className="space-y-3">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default Modal;