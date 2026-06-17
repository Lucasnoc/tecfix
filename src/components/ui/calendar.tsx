import * as React from "react";
import { DayPicker } from "react-day-picker";
import { ChevronLeft, ChevronRight } from "lucide-react";

export type CalendarProps = React.ComponentProps<typeof DayPicker>;

function Calendar({ className, classNames, showOutsideDays = true, ...props }: CalendarProps) {
  return (
    <DayPicker
      showOutsideDays={showOutsideDays}
      className={`p-3 ${className || ""}`}
      classNames={{
        months: "flex flex-col sm:flex-row gap-4",
        month: "flex flex-col gap-4",
        month_caption: "flex justify-center pt-1 relative items-center w-full",
        caption_label: "text-sm font-medium text-gray-900 dark:text-white",
        nav: "flex items-center gap-1",
        button_previous: "absolute left-1 h-7 w-7 flex items-center justify-center rounded-md border border-gray-200 dark:border-zinc-700 bg-transparent hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors text-gray-600 dark:text-gray-400 disabled:opacity-50",
        button_next: "absolute right-1 h-7 w-7 flex items-center justify-center rounded-md border border-gray-200 dark:border-zinc-700 bg-transparent hover:bg-gray-100 dark:hover:bg-zinc-800 transition-colors text-gray-600 dark:text-gray-400 disabled:opacity-50",
        month_grid: "w-full border-collapse",
        weekdays: "flex",
        weekday: "text-gray-500 dark:text-gray-400 rounded-md w-9 font-normal text-[0.8rem] text-center",
        week: "flex w-full mt-2",
        day: "relative p-0 text-center text-sm",
        day_button: "h-9 w-9 p-0 font-normal rounded-md transition-colors hover:bg-gray-100 dark:hover:bg-zinc-800 text-gray-900 dark:text-white aria-selected:opacity-100 focus:outline-none",
        selected: "[&>button]:bg-[#f05451] [&>button]:text-white [&>button]:hover:bg-[#d94846] [&>button]:hover:text-white",
        today: "[&>button]:font-semibold [&>button]:text-[#f05451]",
        outside: "text-gray-400 dark:text-gray-600 opacity-50 [&>button]:text-gray-400 dark:!text-gray-600",
        disabled: "[&>button]:opacity-50 [&>button]:cursor-not-allowed",
        range_middle: "[&>button]:bg-red-50 dark:[&>button]:bg-red-950/30 [&>button]:rounded-none [&>button]:text-gray-900 dark:[&>button]:text-white",
        range_start: "rounded-l-md [&>button]:bg-[#f05451] [&>button]:text-white",
        range_end: "rounded-r-md [&>button]:bg-[#f05451] [&>button]:text-white",
        hidden: "invisible",
        ...classNames,
      }}
      components={{
        Chevron: ({ orientation }) =>
          orientation === "left" ? (
            <ChevronLeft className="h-4 w-4" />
          ) : (
            <ChevronRight className="h-4 w-4" />
          ),
      }}
      {...props}
    />
  );
}

Calendar.displayName = "Calendar";

export { Calendar };
