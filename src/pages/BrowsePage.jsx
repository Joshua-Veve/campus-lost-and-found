import { Calendar, ChevronDown, Search, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ItemCard, ItemCardSkeleton } from '../components/ItemCard';
import { OfflineBanner } from '../components/OfflineBanner';
import { Button } from '../components/ui/Button';
import { Chip } from '../components/ui/Chip';
import { EmptyState } from '../components/ui/EmptyState';
import { PageHero } from '../components/ui/PageHero';
import { ITEM_CATEGORIES } from '../constants/campusData';
import { LOCATIONS } from '../constants/locations';
import { useAdmin } from '../hooks/useAdmin';
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { subscribeAllItems } from '../services/itemsService';
import { isItemArchived } from '../utils/archiving';
import { getFriendlyFirestoreError } from '../utils/errorMessages';

export function BrowsePage() {
  const { user } = useAuth();
  const { isAdmin } = useAdmin();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  const [typeFilter, setTypeFilter] = useState(searchParams.get('type') || 'all');
  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || '');
  const [locationFilter, setLocationFilter] = useState(searchParams.get('location') || '');
  const [dateFilter, setDateFilter] = useState(searchParams.get('date') || '');
  const [showArchived, setShowArchived] = useState(false);
  const [includeSample, setIncludeSample] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    setError('');
    const unsub = subscribeAllItems(
      (data) => {
        setItems(data);
        setLoading(false);
      },
      (err) => {
        setError(getFriendlyFirestoreError(err));
        setLoading(false);
      }
    );
    return unsub;
  }, [reloadKey]);

  const syncUrl = (next) => {
    const params = new URLSearchParams();
    if (next.type && next.type !== 'all') params.set('type', next.type);
    if (next.q) params.set('q', next.q);
    if (next.category) params.set('category', next.category);
    if (next.location) params.set('location', next.location);
    if (next.date) params.set('date', next.date);
    setSearchParams(params, { replace: true });
  };

  const handleTypeChange = (nextType) => {
    setTypeFilter(nextType);
    syncUrl({
      type: nextType,
      q: keyword,
      category: categoryFilter,
      location: locationFilter,
      date: dateFilter,
    });
  };

  const clearFilters = () => {
    setTypeFilter('all');
    setKeyword('');
    setCategoryFilter('');
    setLocationFilter('');
    setDateFilter('');
    setShowArchived(false);
    setSearchParams({}, { replace: true });
  };

  const handleInviteClassmates = async () => {
    const url = `${window.location.origin}/browse`;
    try {
      await navigator.clipboard.writeText(url);
      showToast('App link copied! Share it with your classmates.');
    } catch {
      showToast(`Share this link: ${url}`);
    }
  };

  const baseVisibleItems = useMemo(() => {
    return items.filter((item) => {
      if (item.hidden) return false;
      if (item.isSample && !(isAdmin && includeSample)) return false;
      if (!showArchived && isItemArchived(item)) return false;
      return true;
    });
  }, [items, isAdmin, includeSample, showArchived]);

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return baseVisibleItems.filter((item) => {
      if (typeFilter !== 'all' && item.type !== typeFilter) return false;
      if (categoryFilter && item.category !== categoryFilter) return false;
      if (locationFilter && item.location !== locationFilter) return false;
      if (dateFilter && item.date !== dateFilter) return false;
      if (q) {
        const hay = `${item.title || ''} ${item.description || ''} ${item.location || ''} ${item.locationDetail || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [baseVisibleItems, typeFilter, categoryFilter, locationFilter, dateFilter, keyword]);

  const activeAdvancedCount = [categoryFilter, locationFilter, dateFilter].filter(Boolean).length;
  const hasAnyFilter = Boolean(
    typeFilter !== 'all' || keyword.trim() || activeAdvancedCount > 0 || showArchived
  );

  const eyebrowLabel =
    typeFilter === 'found'
      ? 'BROWSE · FOUND ITEMS'
      : typeFilter === 'lost'
        ? 'BROWSE · LOST ITEMS'
        : 'BROWSE · ALL ITEMS';

  const reportHref = user ? '/report/lost' : '/auth?returnTo=%2Freport%2Flost';

  return (
    <div className="browse-page page-enter">
      <PageHero
        eyebrow={eyebrowLabel}
        title="Browse campus items."
        subtitle="Search lost and found reports across campus buildings and hostels."
        action={
          <Button to={reportHref} variant="primary" showArrow>
            Report Item
          </Button>
        }
      />

      <OfflineBanner
        isOffline={false}
        message={error}
        onRetry={() => setReloadKey((k) => k + 1)}
      />

      <section className="card card--padded filter-panel" aria-label="Search and filters">
        <div className="filter-top-controls">
          <div className="filter-chips-row" role="group" aria-label="Item type">
            <Chip selected={typeFilter === 'all'} onClick={() => handleTypeChange('all')}>
              All ({baseVisibleItems.length})
            </Chip>
            <Chip selected={typeFilter === 'lost'} onClick={() => handleTypeChange('lost')}>
              Lost ({baseVisibleItems.filter((i) => i.type === 'lost').length})
            </Chip>
            <Chip selected={typeFilter === 'found'} onClick={() => handleTypeChange('found')}>
              Found ({baseVisibleItems.filter((i) => i.type === 'found').length})
            </Chip>
          </div>

          <button
            type="button"
            className="btn btn-secondary btn-compact mobile-filters-toggle"
            aria-expanded={mobileFiltersOpen}
            aria-controls="browse-advanced-filters"
            onClick={() => setMobileFiltersOpen((prev) => !prev)}
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
            <span>
              {activeAdvancedCount > 0 ? `Filters (${activeAdvancedCount})` : 'Filters'}
            </span>
          </button>
        </div>

        <div className="filter-grid">
          <div className="field filter-field filter-field--search">
            <label htmlFor="browse-search">Search keyword</label>
            <div className="control-icon-wrap control-icon-wrap--left">
              <Search size={18} strokeWidth={1.9} className="control-icon-wrap__icon" aria-hidden="true" />
              <input
                id="browse-search"
                type="search"
                className="input filter-control filter-control--icon-left"
                enterKeyHint="search"
                value={keyword}
                onChange={(e) => {
                  const val = e.target.value;
                  setKeyword(val);
                  syncUrl({
                    type: typeFilter,
                    q: val,
                    category: categoryFilter,
                    location: locationFilter,
                    date: dateFilter,
                  });
                }}
                placeholder="Title, colour or room"
              />
            </div>
          </div>

          <div
            id="browse-advanced-filters"
            className={`filter-advanced-group ${mobileFiltersOpen ? 'is-open' : ''}`}
          >
            <div className="field filter-field">
              <label htmlFor="browse-category">Category</label>
              <div className="control-icon-wrap control-icon-wrap--right">
                <select
                  id="browse-category"
                  className="select filter-control filter-control--select"
                  value={categoryFilter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCategoryFilter(val);
                    syncUrl({
                      type: typeFilter,
                      q: keyword,
                      category: val,
                      location: locationFilter,
                      date: dateFilter,
                    });
                  }}
                >
                  <option value="">All categories</option>
                  {ITEM_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.label}
                    </option>
                  ))}
                </select>
                <ChevronDown size={18} strokeWidth={1.9} className="control-icon-wrap__icon" aria-hidden="true" />
              </div>
            </div>

            <div className="field filter-field">
              <label htmlFor="browse-location">Location</label>
              <div className="control-icon-wrap control-icon-wrap--right">
                <select
                  id="browse-location"
                  className="select filter-control filter-control--select"
                  value={locationFilter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setLocationFilter(val);
                    syncUrl({
                      type: typeFilter,
                      q: keyword,
                      category: categoryFilter,
                      location: val,
                      date: dateFilter,
                    });
                  }}
                >
                  <option value="">All locations</option>
                  {LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
                <ChevronDown size={18} strokeWidth={1.9} className="control-icon-wrap__icon" aria-hidden="true" />
              </div>
            </div>

            <div className="field filter-field">
              <div className="field-label-row">
                <label htmlFor="browse-date">Date</label>
                {dateFilter ? (
                  <button
                    type="button"
                    className="clear-date-btn"
                    onClick={() => {
                      setDateFilter('');
                      syncUrl({
                        type: typeFilter,
                        q: keyword,
                        category: categoryFilter,
                        location: locationFilter,
                        date: '',
                      });
                    }}
                  >
                    Clear date
                  </button>
                ) : (
                  <span className="field-hint">Any date</span>
                )}
              </div>
              <div className="control-icon-wrap control-icon-wrap--left">
                <Calendar size={18} strokeWidth={1.9} className="control-icon-wrap__icon" aria-hidden="true" />
                <input
                  id="browse-date"
                  type="date"
                  className="input filter-control filter-control--icon-left filter-control--date"
                  value={dateFilter}
                  onChange={(e) => {
                    const val = e.target.value;
                    setDateFilter(val);
                    syncUrl({
                      type: typeFilter,
                      q: keyword,
                      category: categoryFilter,
                      location: locationFilter,
                      date: val,
                    });
                  }}
                />
              </div>
            </div>
          </div>
        </div>

        <div className="filter-toggles-row">
          <label className="checkbox-row" htmlFor="browse-show-archived">
            <input
              id="browse-show-archived"
              type="checkbox"
              checked={showArchived}
              onChange={(e) => setShowArchived(e.target.checked)}
            />
            <span>Show archived</span>
          </label>

          {isAdmin && (
            <label className="checkbox-row" htmlFor="browse-include-sample">
              <input
                id="browse-include-sample"
                type="checkbox"
                checked={includeSample}
                onChange={(e) => setIncludeSample(e.target.checked)}
              />
              <span>Include sample items</span>
            </label>
          )}
        </div>

        <div className="filter-summary">
          <span className="filter-summary__count" aria-live="polite">
            Showing {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
          </span>
          {hasAnyFilter && (
            <button type="button" className="clear-filters-btn" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </section>

      {loading ? (
        <div className="items-grid" aria-busy="true">
          <ItemCardSkeleton />
          <ItemCardSkeleton />
          <ItemCardSkeleton />
          <ItemCardSkeleton />
          <ItemCardSkeleton />
          <ItemCardSkeleton />
        </div>
      ) : baseVisibleItems.length === 0 ? (
        <EmptyState
          icon="grid"
          title="No items posted yet"
          description="Be the first to report a lost or found item on campus, or invite classmates so they know where to look."
          action={
            <Button to={reportHref} variant="primary" showArrow>
              Be the first to report one
            </Button>
          }
          secondaryAction={
            <Button variant="secondary" onClick={handleInviteClassmates}>
              Invite classmates
            </Button>
          }
        />
      ) : filteredItems.length === 0 ? (
        <EmptyState
          icon="filter"
          title="No matching items found"
          description="Try clearing your search keyword or adjusting the category, location, or date filter."
          action={
            <Button variant="primary" onClick={clearFilters}>
              Reset all filters
            </Button>
          }
        />
      ) : (
        <div className="items-grid">
          {filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
