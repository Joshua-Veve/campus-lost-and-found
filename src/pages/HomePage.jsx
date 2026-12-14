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
import { useToast } from '../hooks/useToast';
import { subscribeAllItems } from '../services/itemsService';
import { seedSampleItems } from '../services/seedService';
import { getFirstName, getFriendlyFirestoreError } from '../utils/errorMessages';

export function HomePage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [seeding, setSeeding] = useState(false);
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

  const handleSeed = async () => {
    setSeeding(true);
    try {
      const count = await seedSampleItems(user);
      showToast(`Added ${count} sample campus items for your demo.`);
    } catch (err) {
      showToast(getFriendlyFirestoreError(err), 'error');
    } finally {
      setSeeding(false);
    }
  };

  const firstName = getFirstName(user?.displayName || user?.email);

  const stats = useMemo(() => {
    const activeCount = items.filter(
      (item) => item.status === 'lost' || item.status === 'found'
    ).length;
    const returnedCount = items.filter((item) => item.status === 'returned').length;
    return [
      { label: 'Items reported', value: items.length, caption: 'Total campus posts' },
      { label: 'Active posts', value: activeCount, caption: 'Open lost & found' },
      { label: 'Returned', value: returnedCount, caption: 'Reunited safely' },
    ];
  }, [items]);

  const latestFoundItem = useMemo(
    () => items.find((item) => item.type === 'found' && item.status !== 'returned') || items.find((item) => item.type === 'found'),
    [items]
  );

  const recentItems = items.slice(0, 4);

  return (
    <div className="home-page page-enter">
      <OfflineBanner
        isOffline={false}
        message={error}
        onRetry={() => setReloadKey((k) => k + 1)}
      />

      <PageHero
        eyebrow={`CAMPUS · WELCOME BACK, ${firstName.toUpperCase()}`}
        title="Find what you lost."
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
            to="/report/lost"
            icon="alert-circle"
            title="I lost something"
            description="Share where you last saw your item so anyone who finds it can contact you."
            hint="Takes under 2 minutes"
          />
          <ActionCard
            to="/report/found"
            icon="camera"
            title="I found something"
            description="Snap a quick photo and list the campus spot where you picked it up."
            hint="Photo strongly encouraged"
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
            {items.length === 0 && !loading && (
              <Button variant="secondary" compact disabled={seeding} onClick={handleSeed}>
                {seeding ? 'Seeding…' : 'Load 8 Sample Items'}
              </Button>
            )}
            <Link to="/browse" className="section-link">
              All items ({items.length})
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
            description="Report a lost or found item above, or load 8 realistic sample items for a quick class demonstration."
            action={
              <Button variant="primary" showArrow disabled={seeding} onClick={handleSeed}>
                {seeding ? 'Loading sample items…' : 'Load 8 Sample Items'}
              </Button>
            }
            secondaryAction={
              <Button to="/report/lost" variant="secondary">
                Report Lost Item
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
