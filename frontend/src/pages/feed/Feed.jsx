import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Header from '../../components/header/Header';
import PageTitle from '../../components/PageTitle';
import MediumRecipeCard from '../../components/recipe-cards/MediumRecipeCard';
import Pagination from '../../components/pagination/Pagination';
import IsLoadingPage from '../../components/modals/IsLoadingPage';
import ErrorPage from '../../components/errorPage/ErrorPage';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api';
import './feed.styles.css';

const PAGE_SIZE = 8;
const VISIT_MS = 30 * 60 * 1000;
const CUTOFF_KEY = 'pantryFeedCutoff';

export default function Feed() {
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Math.max(parseInt(searchParams.get('page')) || 1, 1);
    const { token, refreshUser } = useAuth();

    const [feed, setFeed] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [retryKey, setRetryKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const getFeed = async () => {
            setIsLoading(true);
            setError(null);
            setFeed(null);
            try {
                const since = readCutoff();
                const query = `page=${page}&limit=${PAGE_SIZE}${since ? `&since=${encodeURIComponent(since)}` : ''}`;
                const { ok, status, data } = await apiFetch(`/recipe/feed?${query}`, {
                    // const { ok, status, data } = await apiFetch(`/recipe/feed?page=${page}&limit=${PAGE_SIZE}`, {
                    token,
                    signal: controller.signal,
                });
                if (!ok) {
                    setError({ status, message: data.error || data.message });
                } else {
                    console.log(data);
                    setFeed(data);
                    // pin the cutoff for this visit (the 30 minutes restart on every load)
                    sessionStorage.setItem(
                        CUTOFF_KEY,
                        JSON.stringify({ cutoff: data.lastSeenAt, storedAt: Date.now() }),
                    );

                    // opening the feed clears the badge
                    if (data.newCount > 0 && data.latestAt) {
                        apiFetch('/recipe/feed/seen', {
                            method: 'POST',
                            token,
                            body: { upTo: data.latestAt },
                        }).then(({ ok }) => {
                            if (ok) refreshUser();
                        });
                    }
                }
            } catch (err) {
                if (err.name !== 'AbortError') console.error(err);
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        };

        getFeed();
        return () => controller.abort();
    }, [page, token, retryKey]);

    const goToPage = (n) => {
        setSearchParams({ page: n });
        window.scrollTo({ top: 0 });
    };

    const readCutoff = () => {
        try {
            const saved = JSON.parse(sessionStorage.getItem(CUTOFF_KEY));
            if (saved && Date.now() - saved.storedAt < VISIT_MS) return saved.cutoff;
        } catch {
            // ignore a corrupt value
        }
        return null;
    };

    if (isLoading) return <IsLoadingPage />;
    if (error) return <ErrorPage status={error.status} onRetry={() => setRetryKey((key) => key + 1)} />;
    if (!feed) return null;

    const fresh = feed.recipes.filter((recipe) => recipe.isNew);
    const stale = feed.recipes.filter((recipe) => !recipe.isNew);

    const renderCards = (list) => (
        <div className='recipe-grid'>
            {list.map((recipe) => (
                <MediumRecipeCard key={recipe.id} recipe={recipe} />
            ))}
        </div>
    );

    return (
        <div className='app'>
            <PageTitle title={page > 1 ? `Feed (page ${page})` : 'Feed'} />
            <Header />
            <div className='feed-page'>
                <h2>Your Feed</h2>

                {feed.followingCount === 0 ? (
                    <div className='empty-feed-container'>
                        <div className='empty-feed-container-tl'></div>
                        <div className='empty-feed-container-br'></div>
                        <p>
                            You aren't following anyone yet. Follow authors from their profile, or{' '}
                            <Link to='/search'>search for people</Link>, and their new recipes will show up here.
                        </p>
                    </div>
                ) : feed.total === 0 ? (
                    <div className='empty-feed-container'>
                        <div className='empty-feed-container-tl'></div>
                        <div className='empty-feed-container-br'></div>
                        <p>No recipes from the people you follow yet. Check back soon!</p>
                        <p>
                            <Link to='/search'>Search for people</Link> and find more recipes.
                        </p>
                    </div>
                ) : feed.recipes.length === 0 ? (
                    <div className='empty-feed-container'>
                        <div className='empty-feed-container-tl'></div>
                        <div className='empty-feed-container-br'></div>
                        <p>
                            No recipes on this page. <Link to='?page=1'>Go to the first page.</Link>
                        </p>
                    </div>
                ) : null}

                {feed.newCount === 0 && page === 1 && <p className='feed-caught-up'>You're all caught up.</p>}

                {fresh.length > 0 && (
                    <section>
                        <h3 className='feed-section-title'>
                            New <span className='feed-new-count'>{feed.newCount}</span>
                        </h3>
                        {renderCards(fresh)}
                    </section>
                )}

                {fresh.length > 0 && stale.length > 0 && (
                    <div className='feed-divider' role='separator'>
                        <span>You're all caught up.</span>
                    </div>
                )}

                {stale.length > 0 && (
                    <section>
                        <h3 className='feed-section-title'>Earlier</h3>
                        {renderCards(stale)}
                    </section>
                )}

                <Pagination page={page} totalPages={feed.totalPages} onChange={goToPage} />
            </div>
        </div>
    );
}
