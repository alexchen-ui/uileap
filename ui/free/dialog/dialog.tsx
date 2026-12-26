"use client";
import * as Modal from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ComponentProps } from "react";
import { Button } from "../button/button";
import styles from "./dialog.module.css";
export const Dialog = Modal.Root;
export const DialogTrigger = Modal.Trigger;
export const DialogClose = Modal.Close;
export function DialogContent({
  title,
  description,
  children,
  className = "",
  ...rest
}: ComponentProps<typeof Modal.Content> & {
  title: string;
  description?: string;
}) {
  return (
    <Modal.Portal>
      <Modal.Overlay className={"ms-format " + styles.shade} />
      <Modal.Content
        {...(!description ? { "aria-describedby": undefined } : {})}
        {...rest}
        className={"ms-format " + styles.card + " " + className}
      >
        <Modal.Title className={styles.heading}>{title}</Modal.Title>
        {description && (
          <Modal.Description className={styles.body}>
            {description}
          </Modal.Description>
        )}
        <Modal.Close asChild>
          <Button
            aria-label="Close dialog"
            iconOnly
            size="sm"
            variant="ghost"
            className={styles.dismiss}
          >
            <X size={16} />
          </Button>
        </Modal.Close>
        {children}
      </Modal.Content>
    </Modal.Portal>
  );
}
