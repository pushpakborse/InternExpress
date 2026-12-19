import { useEffect, useRef } from 'react';
import { STATUS_LABELS } from '../constants/statuses.js';
import { SORT_LABELS } from '../constants/sortOptions.js';

/** Status and sort apply at once. Search applies on Enter or with the button. */
export default function ApplicationFilters({ filters, onChange }) {
  const searchInput = useRef(null);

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
      <div className="field">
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
      <div className="field">
        <label htmlFor="filter-status">Status</label>
        <select
          id="filter-status"
          value={filters.status}
          onChange={(event) => update({ status: event.target.value })}
        >
          <option value="">All</option>
          <Options labels={STATUS_LABELS} />
        </select>
      </div>
      <div className="field">
        <label htmlFor="filter-sort">Sort by</label>
        <select
          id="filter-sort"
          value={filters.sort}
          onChange={(event) => update({ sort: event.target.value })}
        >
          <Options labels={SORT_LABELS} />
        </select>
      </div>
      <button type="submit" className="button button--secondary">
        Search
      </button>
    </form>
  );
}

function Options({ labels }) {
  return Object.entries(labels).map(([value, label]) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));
}
