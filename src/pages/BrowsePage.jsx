import { Calendar, ChevronDown, Search } from 'lucide-react';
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
import { useAuth } from '../hooks/useAuth';
import { useToast } from '../hooks/useToast';
import { subscribeAllItems } from '../services/itemsService';
import { seedSampleItems } from '../services/seedService';
import { getFriendlyFirestoreError } from '../utils/errorMessages';

export function BrowsePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [seeding, setSeeding] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  const [typeFilter, setTypeFilter] = useState(searchParams.get('type') || 'all');
  const [keyword, setKeyword] = useState(searchParams.get('q') || '');
  const [categoryFilter, setCategoryFilter] = useState(searchParams.get('category') || '');
  const [locationFilter, setLocationFilter] = useState(searchParams.get('location') || '');
  const [dateFilter, setDateFilter] = useState(searchParams.get('date') || '');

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
    setSearchParams({}, { replace: true });
  };

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const count = await seedSampleItems(user);
      showToast(`Loaded ${count} sample campus items.`);
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    } finally {
      setSeeding(false);
    }
  };

  const filteredItems = useMemo(() => {
    const q = keyword.trim().toLowerCase();
    return items.filter((item) => {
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
  }, [items, typeFilter, categoryFilter, locationFilter, dateFilter, keyword]);

  const hasControlFilters = Boolean(
    keyword.trim() || categoryFilter || locationFilter || dateFilter
  );

  const eyebrowLabel =
    typeFilter === 'found'
      ? 'BROWSE · FOUND ITEMS'
      : typeFilter === 'lost'
        ? 'BROWSE · LOST ITEMS'
        : 'BROWSE · ALL ITEMS';

  return (
    <div className="browse-page page-enter">
      <PageHero
        eyebrow={eyebrowLabel}
        title="Browse campus items."
        subtitle="Search lost and found reports across campus buildings and hostels."
        action={
          <>
            {!loading && items.length < 4 && (
              <Button variant="secondary" disabled={seeding} onClick={handleSeed}>
                {seeding ? 'Seeding…' : 'Seed 8 Sample Items'}
              </Button>
            )}
            <Button to="/report/lost" variant="primary" showArrow>
              Report Item
            </Button>
          </>
        }
      />

      <OfflineBanner
        isOffline={false}
        message={error}
        onRetry={() => setReloadKey((k) => k + 1)}
      />

      <section className="card card--padded filter-panel" aria-label="Search and filters">
        <div className="filter-chips-row" role="group" aria-label="Item type">
          <Chip selected={typeFilter === 'all'} onClick={() => handleTypeChange('all')}>
            All ({items.length})
          </Chip>
          <Chip selected={typeFilter === 'lost'} onClick={() => handleTypeChange('lost')}>
            Lost ({items.filter((i) => i.type === 'lost').length})
          </Chip>
          <Chip selected={typeFilter === 'found'} onClick={() => handleTypeChange('found')}>
            Found ({items.filter((i) => i.type === 'found').length})
          </Chip>
        </div>

        <div className="filter-grid">
          <div className="field filter-field">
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
                placeholder="Title, colour, or room (e.g. A2)…"
              />
            </div>
          </div>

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
            <label htmlFor="browse-date">Date</label>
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

        <div className="filter-summary">
          <span className="filter-summary__count" aria-live="polite">
            Showing {filteredItems.length} {filteredItems.length === 1 ? 'item' : 'items'}
          </span>
          {(hasControlFilters || typeFilter !== 'all') && (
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
      ) : items.length === 0 ? (
        <EmptyState
          icon="grid"
          title="No items posted yet"
          description="There are currently no lost or found items in the database. Seed sample items or create the first post."
          action={
            <Button variant="primary" showArrow disabled={seeding} onClick={handleSeed}>
              {seeding ? 'Seeding…' : 'Seed 8 Sample Items'}
            </Button>
          }
          secondaryAction={
            <Button to="/report/found" variant="secondary">
              Report Found Item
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
