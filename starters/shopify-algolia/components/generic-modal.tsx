import { Dialog, DialogClose, DialogContent, DialogHeader, DialogTitle } from "components/ui/dialog"
import { CloseIcon } from "components/icons/close-icon"
import { cn } from "utils/cn"

interface FacetsModalProps {
  open?: boolean
  onOpenChange?: () => void
  title?: string
  children: React.ReactNode
  className?: string
}

export function GenericModal({ open, onOpenChange, title, children, className }: FacetsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={cn("max-w-[90%] content-start border-4 border-[#3b4cca] bg-white shadow-[8px_8px_0px_0px_#3b4cca] sm:max-w-[425px]", className)}>
        <DialogHeader>{!!title && <DialogTitle className="text-2xl font-black uppercase text-[#3b4cca]">⚡ {title}</DialogTitle>}</DialogHeader>
        {children}
        <DialogClose className="absolute right-4 top-4 rounded-full border-2 border-[#3b4cca] bg-[#b71c1c] p-1.5 ring-offset-background transition-all hover:bg-[#ff0000] focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none">
          <CloseIcon className="fill-white" />
          <span className="sr-only">Close</span>
        </DialogClose>
      </DialogContent>
    </Dialog>
  )
}

export function Placeholder() {
  return <div className="fixed inset-0 z-50 flex items-center justify-center"></div>
}
