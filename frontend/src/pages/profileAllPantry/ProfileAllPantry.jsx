import Header from '../../components/header/Header';
import PageTitle from '../../components/PageTitle';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEffect, useState, useRef } from 'react';
import PantryItemCard from './PantryItemCard';
import { apiFetch } from '../../utils/api.js';
import IsLoadingPage from '../../components/modals/IsLoadingPage.jsx';
import ErrorPage from '../../components/errorPage/ErrorPage.jsx';
import './profileAllPantry.styles.css';

const PAGE_SIZE = 16;

export default function ProfileAllPantry() {
    const { username } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Math.max(parseInt(searchParams.get('page')) || 1, 1);
    const { token } = useAuth();

    const [allPantryItems, setAllPantryItems] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);
    const [reloadKey, setReloadKey] = useState(0);
    const [removedCount, setRemovedCount] = useState(0);
    const refreshInBackground = useRef(false);

    useEffect(() => {
        setRemovedCount(0);
    }, [allPantryItems]);

    const handleRemoved = () => {
        refreshInBackground.current = true;
        setRemovedCount((count) => count + 1);
        setReloadKey((key) => key + 1);
    };

    useEffect(() => {
        const controller = new AbortController();

        const background = refreshInBackground.current;
        refreshInBackground.current = false;

        const getPantry = async () => {
            let redirected = false;

            if (!background) {
                setIsLoading(true);
                setError(null);
                setAllPantryItems(null);
            }

            try {
                const { ok, status, data } = await apiFetch(
                    `/pantry/by-user/${encodeURIComponent(username)}?page=${page}&limit=${PAGE_SIZE}`,
                    {
                        method: 'GET',
                        token,
                        signal: controller.signal,
                    },
                );
                if (!ok) {
                    if (!background) setError({ status, message: data.error || data.message });
                } else if (data.items.length === 0 && data.totalPages > 0 && page > data.totalPages) {
                    redirected = true;
                    setSearchParams({ page: data.totalPages }, { replace: true });
                } else {
                    setAllPantryItems(data);
                    console.log(data);
                }
            } catch (err) {
                if (err.name !== 'AbortError') console.error(err);
            } finally {
                if (!controller.signal.aborted && !background && !redirected) setIsLoading(false);
            }
        };

        getPantry();
        return () => controller.abort();
    }, [username, page, token, reloadKey, setSearchParams]);

    const goToPage = (n) => {
        setSearchParams({ page: n });
        window.scrollTo({ top: 0 });
    };

    const displayName = allPantryItems?.user.username ?? username;
    const title = `${displayName}'s pantry${page > 1 ? ` (page ${page})` : ''}`;

    if (isLoading) return <IsLoadingPage />;

    if (error) {
        const notFound = error.status === 404;
        return (
            <ErrorPage
                status={error.status}
                title={notFound ? 'User not found.' : undefined}
                message={notFound ? `We couldn't find a username "${username}".` : undefined}
                onRetry={notFound ? undefined : () => setReloadKey((key) => key + 1)}
            />
        );
    }

    if (!isLoading)
        return (
            <div className='app'>
                <PageTitle title={title} />
                <Header />

                {!isLoading && allPantryItems && (
                    <div className='profile-pantry-page'>
                        <h2 className='profile-pantry-title'>
                            <Link to={`/user/${allPantryItems.user.username}`}>{allPantryItems.user.username}</Link>
                            {`'s Pantry `}({allPantryItems.total - removedCount})
                        </h2>

                        {allPantryItems.items.length === 0 ? (
                            <p>
                                {allPantryItems.total === 0 ? (
                                    'No pantry items yet...'
                                ) : (
                                    <>
                                        No pantry items on this page. <Link to='?page=1'>Go to the first page.</Link>
                                    </>
                                )}
                            </p>
                        ) : (
                            <div className='profile-pantry-grid'>
                                {allPantryItems.items.map((item) => (
                                    <PantryItemCard
                                        key={item.id}
                                        item={item}
                                        isOwnProfile={allPantryItems.isOwnProfile}
                                        onRemoved={handleRemoved}
                                    />
                                ))}
                            </div>
                        )}

                        {allPantryItems.totalPages > 1 && (
                            <nav className='pagination' aria-label='Pagination'>
                                <button onClick={() => goToPage(page - 1)} disabled={page <= 1}>
                                    Previous
                                </button>
                                <span>
                                    Page {page} of {allPantryItems.totalPages}
                                </span>
                                <button onClick={() => goToPage(page + 1)} disabled={page >= allPantryItems.totalPages}>
                                    Next
                                </button>
                            </nav>
                        )}
                    </div>
                )}
            </div>
        );
}
