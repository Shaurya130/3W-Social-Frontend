import { Search, TrendingUp, MessageSquare, Share2 } from 'lucide-react';
import { useState, useCallback } from 'react';
import '../styles/FilterBar.css';

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  activeFilter: string;
  onFilterChange: (filter: string) => void;
}

export function FilterBar({ searchQuery, onSearchChange, activeFilter, onFilterChange }: FilterBarProps) {
  const [searchLoading, setSearchLoading] = useState(false);

  // Debounced search function
  const handleSearchChange = useCallback(async (value: string) => {
    setSearchLoading(true);
    
    // TODO: Replace with actual API search call
    // const response = await fetch(`/api/posts/search?q=${encodeURIComponent(value)}&filter=${activeFilter}`);
    // const results = await response.json();
    // onSearchChange(value, results);
    
    // Simulate API delay
    await new Promise(resolve => setTimeout(resolve, 300));
    onSearchChange(value);
    setSearchLoading(false);
  }, [activeFilter, onSearchChange]);

  const handleFilterChange = async (filter: string) => {
    // TODO: Replace with actual API call to fetch filtered posts
    // const response = await fetch(`/api/posts?filter=${filter}&search=${searchQuery}`);
    // const posts = await response.json();
    // onFilterChange(filter, posts);
    
    onFilterChange(filter);
  };
  return (
    <div className="filter-bar">
      <div className="filter-search">
        <Search className="filter-search-icon" size={18} />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => handleSearchChange(e.target.value)}
          placeholder={searchLoading ? "Searching..." : "Search posts..."}
          className="filter-search-input"
          disabled={searchLoading}
        />
      </div>

      <div className="filter-buttons">
        <button
          onClick={() => handleFilterChange('recent')}
          className={`filter-button ${activeFilter === 'recent' ? 'active' : ''}`}
        >
          Recent
        </button>
        <button
          onClick={() => handleFilterChange('most-liked')}
          className={`filter-button ${activeFilter === 'most-liked' ? 'active' : ''}`}
        >
          <TrendingUp size={16} />
          Most Liked
        </button>
        <button
          onClick={() => handleFilterChange('most-commented')}
          className={`filter-button ${activeFilter === 'most-commented' ? 'active' : ''}`}
        >
          <MessageSquare size={16} />
          Most Commented
        </button>
        <button
          onClick={() => handleFilterChange('most-shared')}
          className={`filter-button ${activeFilter === 'most-shared' ? 'active' : ''}`}
        >
          <Share2 size={16} />
          Most Shared
        </button>
      </div>
    </div>
  );
}
