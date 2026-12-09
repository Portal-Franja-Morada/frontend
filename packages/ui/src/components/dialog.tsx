import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { AlertDialog as AlertDialogPrimitive } from "@base-ui/react/alert-dialog";
import { cn } from "cn";

const DialogOptionsContext = React.createContext<{ destructive: boolean }>({
  destructive: false,
});

type DialogRootProps =
  | (DialogPrimitive.Root.Props & {
      destructive?: false;
      /**
       * When false, clicking the backdrop does not close the dialog.
       */
      dismissOnOverlayClick?: boolean;
    })
  | (AlertDialogPrimitive.Root.Props & {
      destructive: true;
      dismissOnOverlayClick?: never;
    });

function Dialog(props: DialogRootProps) {
  if (props.destructive) {
    const { destructive: _, ...alertProps } = props;
    void _;
    return (
      <DialogOptionsContext.Provider value={{ destructive: true }}>
        <AlertDialogPrimitive.Root data-slot="dialog" {...alertProps} />
      </DialogOptionsContext.Provider>
    );
  }

  const {
    destructive: _,
    dismissOnOverlayClick,
    disablePointerDismissal,
    ...dialogProps
  } = props;
  void _;

  return (
    <DialogOptionsContext.Provider value={{ destructive: false }}>
      <DialogPrimitive.Root
        data-slot="dialog"
        disablePointerDismissal={
          dismissOnOverlayClick === false ? true : disablePointerDismissal
        }
        {...dialogProps}
      />
    </DialogOptionsContext.Provider>
  );
}

function DialogTrigger(
  props:
    | DialogPrimitive.Trigger.Props
    | AlertDialogPrimitive.Trigger.Props,
) {
  const { destructive } = React.useContext(DialogOptionsContext);
  if (destructive) {
    return (
      <AlertDialogPrimitive.Trigger
        data-slot="dialog-trigger"
        {...(props as AlertDialogPrimitive.Trigger.Props)}
      />
    );
  }
  return (
    <DialogPrimitive.Trigger
      data-slot="dialog-trigger"
      {...(props as DialogPrimitive.Trigger.Props)}
    />
  );
}

function DialogPortal({
  ...props
}: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({
  ...props
}: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogTitle({
  className,
  ...props
}: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(className)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(className)}
      {...props}
    />
  );
}

const dialogLayoutClasses = {
  default: {
    viewport:
      "fixed inset-0 z-50 flex items-end justify-center p-5 sm:items-center",
    backdrop: "fixed inset-0 z-50 bg-black/40",
    content: "w-full max-w-md rounded-xl bg-white p-6 shadow-lg outline-none",
  },
  sheet: {
    viewport:
      "fixed inset-0 z-50 flex items-end justify-center p-0 lg:items-center lg:p-6",
    backdrop: "fixed inset-0 z-50 bg-black/40",
    content:
      "max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-t-2xl bg-white p-6 shadow-xl outline-none lg:rounded-2xl",
  },
  admin: {
    viewport: "fixed inset-0 z-50 flex items-center justify-center px-5",
    backdrop: "fixed inset-0 z-50 bg-franja-dark/40",
    content:
      "w-full max-w-[560px] rounded-[10px] border border-franja-border bg-white p-6 shadow-sm outline-none",
  },
  lightbox: {
    viewport: "fixed inset-0 z-50 flex items-center justify-center p-4",
    backdrop: "fixed inset-0 z-50 bg-black/80",
    content: "relative w-full max-w-5xl outline-none",
  },
  menu: {
    viewport: "relative w-full",
    backdrop: "",
    content:
      "mt-4 flex w-full flex-col gap-4 border-t border-franja-border pt-4 outline-none lg:hidden",
  },
} as const;

type DialogLayout = keyof typeof dialogLayoutClasses;

type DialogContentProps = DialogPrimitive.Popup.Props & {
  layout?: DialogLayout;
  overlayClassName?: string;
  viewportClassName?: string;
  showBackdrop?: boolean;
  portalContainer?: DialogPrimitive.Portal.Props["container"];
};

function DialogContent({
  className,
  children,
  layout = "default",
  overlayClassName,
  viewportClassName,
  showBackdrop = true,
  portalContainer,
  initialFocus,
  ...props
}: DialogContentProps) {
  const styles = dialogLayoutClasses[layout];

  return (
    <DialogPortal container={portalContainer}>
      {showBackdrop && styles.backdrop ? (
        <DialogPrimitive.Backdrop
          data-slot="dialog-overlay"
          className={cn(styles.backdrop, overlayClassName)}
        />
      ) : null}
      <DialogPrimitive.Viewport
        data-slot="dialog-viewport"
        className={cn(styles.viewport, viewportClassName)}
      >
        <DialogPrimitive.Popup
          data-slot="dialog-content"
          className={cn(styles.content, className)}
          initialFocus={initialFocus}
          {...props}
        >
          {children}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Viewport>
    </DialogPortal>
  );
}

function Sheet(props: DialogRootProps) {
  return <Dialog {...props} />;
}

function SheetContent({
  className,
  ...props
}: Omit<DialogContentProps, "layout">) {
  return <DialogContent layout="sheet" className={className} {...props} />;
}

const SheetTrigger = DialogTrigger;
const SheetClose = DialogClose;
const SheetTitle = DialogTitle;
const SheetDescription = DialogDescription;
const SheetPortal = DialogPortal;

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetPortal,
  SheetTitle,
  SheetTrigger,
  type DialogLayout,
};