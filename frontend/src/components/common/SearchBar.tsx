'use client';

import { useState } from 'react';
import { Search } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function SearchBar() {
  const [query, setQuery] = useState('');
  const router = useRouter();

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/store?search=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <form onSubmit={handleSearch} className="relative w-full max-w-md">
      <Search
        size={18}
        className="absolute left-3 top-1/2 -translate-y-1/2 text-pf-text-muted"
      />
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Поиск игр..."
        className="w-full pl-10 pr-4 py-2 rounded-lg bg-pf-darker border border-pf-border
                   text-sm text-pf-text placeholder-pf-text-muted
                   focus:outline-none focus:border-pf-accent focus:ring-1 focus:ring-pf-accent/50
                   transition-all duration-200"
      />
    </form>
  );
}