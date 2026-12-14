import { ITEM_CATEGORIES } from '../constants/campusData';
import { Icon } from './Icons';

// Hick's Law: 8-option visual icon grid reduces decision time compared to an ungrouped list
export function CategoryGrid({ value, onChange, error, errorId = 'category-error' }) {
  return (
    <fieldset className="category-fieldset" aria-describedby={error ? errorId : undefined}>
      <legend className="field-label">
        Category <span aria-hidden="true">*</span>
      </legend>
      <div className="category-grid" role="radiogroup" aria-label="Item category">
        {ITEM_CATEGORIES.map((cat) => {
          const selected = value === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="radio"
              aria-checked={selected}
              className={`category-tile ${selected ? 'is-selected' : ''}`}
              onClick={() => onChange(cat.id)}
            >
              <span className="category-tile__icon">
                <Icon name={cat.icon} size={22} />
              </span>
              <span className="category-tile__label">{cat.label}</span>
            </button>
          );
        })}
      </div>
      {error && (
        <p id={errorId} className="field-error">
          <Icon name="alert-circle" size={15} />
          <span>{error}</span>
        </p>
      )}
    </fieldset>
  );
}
