import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CATEGORIES } from "@/lib/utils";

export function FilterBar({ filters, onFilterChange }) {
  return (
    <section
      aria-label="Filter and search subscriptions"
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center"
    >
      <div className="relative flex-1">
        <Search
          className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-slate-400"
          aria-hidden="true"
        />
        <Input
          type="search"
          aria-label="Search subscriptions by name"
          placeholder="Search by subscription name..."
          value={filters.search}
          onChange={(e) => onFilterChange("search", e.target.value)}
          className="h-9 bg-white pl-8"
        />
      </div>

      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3 lg:w-auto lg:shrink-0">
        <Select
          value={filters.status}
          onValueChange={(value) => onFilterChange("status", value)}
        >
          <SelectTrigger
            aria-label="Filter by status"
            className="h-9 w-full bg-white sm:w-36"
          >
            <SelectValue placeholder="Status" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="paused">Paused</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>

        <Select
          value={filters.category}
          onValueChange={(value) => onFilterChange("category", value)}
        >
          <SelectTrigger
            aria-label="Filter by category"
            className="h-9 w-full bg-white sm:w-40"
          >
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="all">All Categories</SelectItem>
            {CATEGORIES.map((category) => (
              <SelectItem key={category} value={category}>
                {category}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={filters.sort}
          onValueChange={(value) => onFilterChange("sort", value)}
        >
          <SelectTrigger
            aria-label="Sort subscriptions"
            className="h-9 w-full bg-white sm:w-48"
          >
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent position="popper">
            <SelectItem value="nextBillingDate">Next Billing Date</SelectItem>
            <SelectItem value="-amount">Cost: High to Low</SelectItem>
            <SelectItem value="amount">Cost: Low to High</SelectItem>
          </SelectContent>
        </Select>
      </div>
    </section>
  );
}
