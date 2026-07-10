"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { IoMdClose } from "react-icons/io";

interface ModalAlbumsProps {
  isOpen: boolean;
  onChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: React.ReactNode;
}

const ModalAlbums: React.FC<ModalAlbumsProps> = ({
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
          className="
            fixed
            inset-0
            z-40
            bg-black/80
            backdrop-blur-sm
          "
        />

        {/* CONTENT */}
        <Dialog.Content
          className="
            fixed
            z-50

            left-1/2
            top-1/2

            w-[95vw]
            max-w-3xl

            max-h-[90vh]
            overflow-y-auto

            -translate-x-1/2
            -translate-y-1/2

            rounded-2xl
            border
            border-neutral-800

            bg-neutral-900

            p-8

            shadow-2xl

            focus:outline-none
          "
        >

          {/* CLOSE */}
          <Dialog.Close asChild>
            <button
              className="
                absolute
                right-4
                top-4

                flex
                h-10
                w-10
                items-center
                justify-center

                rounded-full

                bg-neutral-800
                text-neutral-400

                transition

                hover:bg-neutral-700
                hover:text-white
              "
            >
              <IoMdClose size={22} />
            </button>
          </Dialog.Close>

          {/* HEADER */}
          <div className="mb-6 border-b border-neutral-800 pb-4">
            <Dialog.Title
              className="
                text-3xl
                font-bold
                text-white
              "
            >
              {title}
            </Dialog.Title>

            {description && (
              <Dialog.Description
                className="
                  mt-2
                  text-sm
                  text-neutral-400
                "
              >
                {description}
              </Dialog.Description>
            )}
          </div>

          {/* BODY */}
          <div className="space-y-4">
            {children}
          </div>

        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

export default ModalAlbums;