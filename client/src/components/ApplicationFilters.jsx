import { useEffect, useRef } from 'react';
import { SORT_LABELS } from '../constants/sortOptions.js';
import { STATUS_LABELS } from '../constants/statuses.js';
import { useFlip } from '../hooks/useFlip.js';

const STATUS_CHOICES = Object.entries({ '': 'All', ...STATUS_LABELS });

/** Status and sort apply at once. Search applies on Enter or with the button. */
export default function ApplicationFilters({ filters, onChange }) {
  const searchInput = useRef(null);
  const pillsRef = useRef(null);
  useFlip(pillsRef);

  // Keeps the box correct when the filters change elsewhere, such as "Clear filters".
  useEffect(() => {
    searchInput.current.value = filters.search;
  }, [filters.search]);

  function update(changes) {
    onChange({ ...filters, search: searchInput.current.value.trim(), ...changes });
  }

  function handleSubmit(event) {
    event.preventDefault();
    update({});
  }

  return (
    <form className="filters" role="search" onSubmit={handleSubmit}>
      <div className="filters__row">
        <div className="field field--wide">
          <label htmlFor="filter-search">Search</label>
          <input
            id="filter-search"
            ref={searchInput}
            type="search"
            maxLength={100}
            placeholder="Company, role or location"
            defaultValue={filters.search}
          />
        </div>
        <button type="submit" className="button button--secondary">
          Search
        </button>
        <div className="field">
          <label htmlFor="filter-sort">Sort by</label>
          <select
            id="filter-sort"
            value={filters.sort}
            onChange={(event) => update({ sort: event.target.value })}
          >
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div ref={pillsRef} className="pills" role="group" aria-label="Filter by status">
        {STATUS_CHOICES.map(([value, label]) => {
          const isActive = filters.status === value;
          return (
            <button
              key={value}
              type="button"
              className="pill"
              aria-pressed={isActive}
              onClick={() => update({ status: value })}
            >
              {isActive && <span className="pill__marker" data-flip="marker" />}
              <span className="pill__text">{label}</span>
            </button>
          );
        })}
      </div>
    </form>
  );
}
