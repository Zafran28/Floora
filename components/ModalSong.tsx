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
        <Dialog.Overlay className="fixed inset-0 bg-black/70 backdrop-blur-sm" />

        {/* CONTENT */}
        <Dialog.Content
          className="
            fixed left-1/2 top-1/2
            w-[95vw] max-w-2xl
            max-h-[90vh]
            -translate-x-1/2 -translate-y-1/2

            bg-neutral-900
            border border-neutral-700
            rounded-xl
            shadow-xl

            p-6
            overflow-y-auto
            focus:outline-none
          "
        >
          {/* HEADER */}
          <div className="flex items-start justify-between mb-4">
            <div>
              <Dialog.Title className="text-xl font-bold text-white">
                {title}
              </Dialog.Title>

              {description && (
                <Dialog.Description className="text-sm text-neutral-400 mt-1">
                  {description}
                </Dialog.Description>
              )}
            </div>

            <Dialog.Close asChild>
              <button className="text-neutral-400 hover:text-white">
                <IoMdClose size={22} />
              </button>
            </Dialog.Close>
          </div>

          {/* CONTENT */}
          <div>{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default Modal;