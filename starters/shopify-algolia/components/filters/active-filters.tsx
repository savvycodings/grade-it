import { FadeOutMask } from "components/fade-out-mask"
import { AnimatePresence, motion } from "motion/react"
import { CloseIcon } from "components/icons/close-icon"
import { cn } from "utils/cn"
import { slugToName } from "utils/slug-name"

interface ActiveFiltersProps {
  filtersCount: number
  setShowFilterTags: (show: boolean) => void
  showFilterTags: boolean
  filtersActive: boolean
  page: number
  filters: string[]
  removeTag: (value: string) => void
}

export function ActiveFilters({
  filtersCount,
  setShowFilterTags,
  showFilterTags,
  filtersActive,
  page,
  filters,
  removeTag,
}: ActiveFiltersProps) {
  return (
    <>
      <div className="flex items-baseline justify-between pb-2 tracking-tight">
        <p className="text-sm font-black uppercase text-[#3b4cca]">
          {filtersCount === 0 ? "No Filters Selected" : `⚡ Active Filters (${filtersCount})`}
        </p>
        <button
          className={cn(
            "rounded-md border-2 border-[#3b4cca] bg-white px-2 py-1 text-xs font-bold uppercase text-[#3b4cca] shadow-[2px_2px_0px_0px_#3b4cca] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:shadow-[1px_1px_0px_0px_#3b4cca]",
            filtersActive ? "visible" : "hidden"
          )}
          onClick={() => setShowFilterTags(!showFilterTags)}
        >
          {showFilterTags ? "Hide" : "Show"}
        </button>
      </div>
      <motion.div
        initial={false}
        animate={{ height: showFilterTags && filtersActive ? 100 : 0 }}
        className={cn("relative h-full max-h-[100px] overflow-hidden rounded-lg")}
      >
        <FadeOutMask />
        <div
          className={cn(
            "isolate flex h-full flex-wrap content-start items-start justify-start gap-2 overflow-y-auto rounded-lg border-2 border-[#3b4cca]/30 bg-gradient-to-br from-[#ffde00]/5 to-white p-3"
          )}
        >
          <AnimatePresence mode="popLayout" initial={false} key={page}>
            {filters.map((el, index) => {
              if (typeof el === "string") {
                const isCategory = el.includes(" > ")
                const categoryName = el.split(" > ").pop()?.trim()
                return (
                  <motion.div
                    key={el}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, zIndex: -1, transition: { duration: 0.1, delay: 0 } }}
                    transition={{ duration: 0.2, ease: "easeInOut", delay: 0.02 * index }}
                    className="group flex grow-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border-2 border-[#3b4cca] bg-white py-1.5 pl-2 pr-3 text-xs font-bold uppercase shadow-[2px_2px_0px_0px_#3b4cca] transition-all hover:translate-x-[1px] hover:translate-y-[1px] hover:bg-[#ffde00]/20 hover:shadow-[1px_1px_0px_0px_#3b4cca]"
                    onClick={() => removeTag(el)}
                  >
                    <span className="flex items-center justify-center rounded-full border-2 border-[#3b4cca] bg-[#b71c1c] p-0.5 transition-all group-hover:bg-[#ff0000]">
                      <CloseIcon className="size-2 fill-white transition-colors" />
                    </span>
                    <span className="font-black tracking-tight text-[#3b4cca]">
                      {isCategory && categoryName ? slugToName(categoryName) : el}
                    </span>
                  </motion.div>
                )
              }
            })}
          </AnimatePresence>
        </div>
      </motion.div>
    </>
  )
}
