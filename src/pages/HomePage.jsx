import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ItemCard, ItemCardSkeleton } from '../components/ItemCard';
import { OfflineBanner } from '../components/OfflineBanner';
import { ActionCard } from '../components/ui/ActionCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { HighlightCard } from '../components/ui/HighlightCard';
import { PageHero } from '../components/ui/PageHero';
import { StatCard } from '../components/ui/StatCard';
import { ITEM_CATEGORIES } from '../constants/campusData';
import { useAuth } from '../hooks/useAuth';
import { subscribeAllItems } from '../services/itemsService';
import { isItemArchived } from '../utils/archiving';
import { getFirstName, getFriendlyFirestoreError } from '../utils/errorMessages';

export function HomePage() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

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

  const visibleItems = useMemo(
    () => items.filter((item) => !item.hidden && !item.isSample && !isItemArchived(item)),
    [items]
  );

  const firstName = getFirstName(user?.displayName || user?.email);

  const stats = useMemo(() => {
    const activeCount = visibleItems.filter(
      (item) => item.status === 'lost' || item.status === 'found'
    ).length;
    const returnedCount = items.filter(
      (item) => !item.hidden && !item.isSample && item.status === 'returned'
    ).length;
    return [
      { label: 'Reported', value: visibleItems.length, caption: 'Campus posts' },
      { label: 'Active', value: activeCount, caption: 'Still open' },
      { label: 'Returned', value: returnedCount, caption: 'Reunited' },
    ];
  }, [visibleItems, items]);

  const latestFoundItem = useMemo(
    () =>
      visibleItems.find((item) => item.type === 'found' && item.status !== 'returned') ||
      visibleItems.find((item) => item.type === 'found'),
    [visibleItems]
  );

  const recentItems = visibleItems.slice(0, 4);

  const lostHref = user ? '/report/lost' : '/auth?returnTo=%2Freport%2Flost';
  const foundHref = user ? '/report/found' : '/auth?returnTo=%2Freport%2Ffound';

  return (
    <div className="home-page page-enter">
      <OfflineBanner
        isOffline={false}
        message={error}
        onRetry={() => setReloadKey((k) => k + 1)}
      />

      <PageHero
        eyebrow={
          user
            ? `CAMPUS · WELCOME BACK, ${firstName.toUpperCase()}`
            : 'ACADEMIC CITY · CAMPUS LOST & FOUND'
        }
        title="Lost something? Found something?"
        subtitle="Report misplaced belongings, browse found items across campus, and message finders privately."
        action={
          <Button to="/browse" variant="primary" showArrow>
            Browse items
          </Button>
        }
      />

      <section className="home-section" aria-label="Campus statistics">
        <StatCard stats={stats} />
      </section>

      <section className="home-section" aria-labelledby="quick-actions-heading">
        <div className="section-header">
          <h2 id="quick-actions-heading" className="h2-editorial">
            Start a report
          </h2>
        </div>

        <div className="action-cards-stack">
          <ActionCard
            to={lostHref}
            icon="alert-circle"
            title="I lost something"
            description="Share where you last saw your item so anyone who finds it can contact you."
            hint={user ? 'Takes under 2 minutes' : 'Sign in with @acity.edu.gh to report'}
          />
          <ActionCard
            to={foundHref}
            icon="camera"
            title="I found something"
            description="Snap a quick photo and list the campus spot where you picked it up."
            hint={user ? 'Photo strongly encouraged' : 'Sign in with @acity.edu.gh to report'}
          />
        </div>
      </section>

      {latestFoundItem && (
        <section className="home-section" aria-labelledby="latest-found-heading">
          <div className="section-header">
            <h2 id="latest-found-heading" className="h2-editorial">
              Spotlight
            </h2>
          </div>
          <HighlightCard item={latestFoundItem} />
        </section>
      )}

      <section className="home-section" aria-labelledby="quick-categories-heading">
        <div className="section-header">
          <h2 id="quick-categories-heading" className="h2-editorial">
            Browse by category
          </h2>
          <Link to="/browse" className="section-link">
            View all
          </Link>
        </div>

        <div className="category-chips-row">
          {ITEM_CATEGORIES.map((cat) => (
            <Link key={cat.id} to={`/browse?category=${cat.id}`} className="chip chip--link">
              {cat.label}
            </Link>
          ))}
        </div>
      </section>

      <section className="home-section" aria-labelledby="recent-items-heading">
        <div className="section-header">
          <h2 id="recent-items-heading" className="h2-editorial">
            Recent campus reports
          </h2>
          <div className="section-actions">
            <Link to="/browse" className="section-link">
              All items ({visibleItems.length})
            </Link>
          </div>
        </div>

        {loading ? (
          <div className="items-grid" aria-busy="true">
            <ItemCardSkeleton />
            <ItemCardSkeleton />
            <ItemCardSkeleton />
            <ItemCardSkeleton />
          </div>
        ) : recentItems.length === 0 ? (
          <EmptyState
            icon="search"
            title="No campus items reported yet"
            description="Be the first to report a lost or found item on campus."
            action={
              <Button to={lostHref} variant="primary" showArrow>
                Be the first to report one
              </Button>
            }
          />
        ) : (
          <div className="items-grid">
            {recentItems.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
