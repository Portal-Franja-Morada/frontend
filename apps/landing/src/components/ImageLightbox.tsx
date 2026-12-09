import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@franja/ui/components/dialog";
import { useRef } from "react";
import { OptimizedImage } from "./OptimizedImage";

type ImageLightboxProps = {
  src: string;
  alt: string;
  onClose: () => void;
};

export function ImageLightbox({ src, alt, onClose }: ImageLightboxProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  return (
    <Dialog
      open
      onOpenChange={(nextOpen) => {
        if (!nextOpen) onClose();
      }}
    >
      <DialogContent
        layout="lightbox"
        initialFocus={closeRef}
      >
        <DialogTitle className="sr-only">{alt}</DialogTitle>
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          className="absolute -top-10 right-0 text-sm font-bold text-white"
        >
          Cerrar
        </button>
        <OptimizedImage
          src={src}
          alt={alt}
          layout="detail"
          loading="eager"
          className="aspect-[960/400] max-h-[80vh] w-full rounded-xl object-contain"
        />
      </DialogContent>
    </Dialog>
  );
}