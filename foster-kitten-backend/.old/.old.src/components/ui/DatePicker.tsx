/**
 * File: DatePicker.tsx
 * Path: src/components/ui
 */

import React, { useState } from "react"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"

import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

export interface CustomDatePickerProps {
  label?: string
  value: string | null
  onChange: (value: string) => void
  className?: string
  error?: string
  required?: boolean
  disabled?: boolean
}

export const CustomDatePicker: React.FC<CustomDatePickerProps> = ({
  label = "Select a date",
  value,
  onChange,
  className,
  error,
  required = false,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [internalDate, setInternalDate] = useState(value ?? "")

  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newDate = e.target.value
    setInternalDate(newDate)
    onChange(newDate)
    setIsOpen(false)
  }

  return (
    <div className={cn("space-y-2", className)}>
      <label className="block text-sm font-medium text-gray-700">
        {label} {required && <span className="text-red-500">*</span>}
      </label>
      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            role="combobox"
            className={cn(
              "w-full justify-between",
              error ? "border-red-300" : "border-border"
            )}
            disabled={disabled}
          >
            {value ? format(new Date(value), "PPP") : <span className="text-muted-foreground">Pick a date</span>}
            <CalendarIcon className="ml-2 h-4 w-4 opacity-50" />
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2" align="start">
          <input
            type="date"
            className="w-full px-3 py-2 rounded-md border focus:outline-none focus:ring"
            value={internalDate}
            onChange={handleDateChange}
          />
        </PopoverContent>
      </Popover>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
}

export default CustomDatePicker
