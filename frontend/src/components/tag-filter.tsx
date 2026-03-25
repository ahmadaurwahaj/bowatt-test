import { Search, X } from "lucide-react";
import { Input } from "./ui/input";
import { Badge } from "./ui/badge";

interface TagFilterProps {
  handleSearch: (e: React.FormEvent) => void;
  searchInput: string;
  setSearchInput: React.Dispatch<React.SetStateAction<string>>;
  activeTags: string[];
  clearFilter: () => void;
  clearTag: (tag: string) => void;
}

export default function TagFilter({
  handleSearch,
  searchInput,
  setSearchInput,
  activeTags,
  clearFilter,
  clearTag,
}: TagFilterProps) {
  return (
    <div>
      <form onSubmit={handleSearch} className="mb-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            placeholder="Search by tag..."
            className="pl-10"
          />
        </div>
      </form>

      {activeTags.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="text-sm text-muted-foreground">Filtered by:</span>
          {activeTags.map((tag) => (
            <Badge
              key={tag}
              variant="secondary"
              className="gap-1 pr-1 border-0"
            >
              #{tag}
              <button
                type="button"
                onClick={() => clearTag(tag)}
                className="ml-1 rounded-full p-0.5 hover:bg-black/10 dark:hover:bg-white/20"
              >
                <X className="h-3 w-3" />
              </button>
            </Badge>
          ))}
          {activeTags.length > 1 && (
            <button
              type="button"
              onClick={clearFilter}
              className="text-xs text-muted-foreground hover:text-foreground underline"
            >
              Clear all
            </button>
          )}
        </div>
      )}
    </div>
  );
}
