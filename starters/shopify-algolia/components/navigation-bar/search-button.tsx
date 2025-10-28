"use client"

import { useModalStore } from "stores/modal-store"

export function SearchButton() {
  const openModal = useModalStore((s) => s.openModal)

  return (
    <button
      aria-label="Launch search modal"
      className="flex size-8 cursor-pointer items-center justify-center bg-transparent p-0 transition-transform active:scale-[0.98]"
      onClick={() => openModal("search")}
    >
      <img src="/icons/search.png" alt="Search" className="size-full brightness-0 invert" />
    </button>
  )
}
