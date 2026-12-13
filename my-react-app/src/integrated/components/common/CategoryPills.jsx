import React from 'react';

export default function CategoryPills({ categories, selectedCategory, onSelectCategory }) {
  return (
    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-2">
      <button
        onClick={() => onSelectCategory('')}
        className={`shrink-0 px-4 py-2 rounded-full text-xs font-semibold transition-all ${
          !selectedCategory || selectedCategory === 'All'
            ? 'pill-solid-active'
            : 'pill-solid'
        }`}
      >
        All Categories
      </button>

      {categories.map((cat) => {
        const isSelected = selectedCategory?.toLowerCase() === cat.name.toLowerCase();
        return (
          <button
            key={cat.name}
            onClick={() => onSelectCategory(isSelected ? '' : cat.name)}
            className={`shrink-0 flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold transition-all ${
              isSelected
                ? 'pill-solid-active'
                : 'pill-solid'
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
}
