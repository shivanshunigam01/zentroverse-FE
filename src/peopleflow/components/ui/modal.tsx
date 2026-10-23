"use client"

import type { ComponentProps } from "react"

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@hr/components/ui/dialog"

function ModalContent({
  className,
  ...props
}: ComponentProps<typeof DialogContent>) {
  return <DialogContent size="md" className={className} {...props} />
}

const Modal = Dialog
const ModalTrigger = DialogTrigger
const ModalClose = DialogClose
const ModalHeader = DialogHeader
const ModalFooter = DialogFooter
const ModalTitle = DialogTitle
const ModalDescription = DialogDescription

export {
  Modal,
  ModalTrigger,
  ModalContent,
  ModalHeader,
  ModalFooter,
  ModalTitle,
  ModalDescription,
  ModalClose,
}
