import { useState } from "react";
import { Search } from "lucide-react";

interface SearchInputProps {
  initialQuery?: string;
  onSearch: (query: string) => void;
}

export function SearchInput({ initialQuery = "", onSearch }: SearchInputProps) {
  const [query, setQuery] = useState(initialQuery);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex w-full items-center">
      <Search className="absolute left-4 size-5 text-muted-foreground" />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search by phone, URL, email, or scam type..."
        className="h-14 w-full rounded-2xl border border-hairline bg-surface/40 py-3 pl-12 pr-4 text-base text-foreground placeholder:text-muted-foreground focus:border-signal/40 focus:outline-none"
      />
      <button
        type="submit"
        className="absolute right-2 rounded-xl bg-signal/10 px-4 py-2 text-sm font-medium text-signal hover:bg-signal/20 transition-colors"
      >
        Search
      </button>
    </form>
  );
}
