import Header from '../../components/header/Header';
import PageTitle from '../../components/PageTitle';
import MediumRecipeCard from '../../components/recipe-cards/MediumRecipeCard';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEffect, useState } from 'react';
import { API_URL, apiFetch } from '../../utils/api.js';
import IsLoadingPage from '../../components/modals/IsLoadingPage.jsx';
import ErrorPage from '../../components/errorPage/ErrorPage.jsx';
import './profileAllRecipes.styles.css';

const PAGE_SIZE = 8;

export default function ProfileAllRecipes() {
    const { username } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Math.max(parseInt(searchParams.get('page')) || 1, 1);
    const { token } = useAuth();

    const [allRecipes, setAllRecipes] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [message, setMessage] = useState(null);
    const [error, setError] = useState(null);
    const [retryKey, setRetryKey] = useState(0);

    useEffect(() => {
        const controller = new AbortController();

        const getRecipes = async () => {
            setIsLoading(true);
            setError(null);
            setAllRecipes(null);
            try {
                const { ok, status, data } = await apiFetch(`/recipe/by-user/${encodeURIComponent(username)}?page=${page}&limit=${PAGE_SIZE}`, {
                    method: 'GET',
                    token,
                    signal: controller.signal,
                });
                if (!ok) {
                    setError({ status, message: data.error || data.message });
                    // showToast(data.message || data.error, { type: 'error' });
                } else {
                    // console.log(data);
                    setAllRecipes(data);
                    setMessage(null);
                }
            } catch (err) {
                if (err.name !== 'AbortError') console.error(err);
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        };

        getRecipes();
        return () => controller.abort();
    }, [username, page, token, retryKey]);

    const goToPage = (n) => {
        setSearchParams({ page: n });
        window.scrollTo({ top: 0 });
    };

    const displayName = allRecipes?.user.username ?? username;
    const title = `${displayName}'s recipes${page > 1 ? ` (page ${page})` : ''}`;

    if (isLoading) return <IsLoadingPage />;

    if (error) {
        const notFound = error.status === 404;
        return <ErrorPage status={error.status} title={notFound ? 'User not found.' : undefined} message={notFound ? `We couldn't find recipes for "${username}".` : undefined} onRetry={notFound ? undefined : () => setRetryKey((key) => key + 1)} />;
    }

    if (!isLoading)
        return (
            <div className='app'>
                <PageTitle title={title} />
                <Header />

                {!isLoading && error && (
                    <div className='all-recipes-error'>
                        <h2>{error.status === 404 ? 'User not found.' : 'Something went wrong.'}</h2>
                        <p>{error.text}</p>
                        <p>
                            Return to <Link to={`/user/${username}`}>{username}</Link>
                            {`'s Profile.`}
                        </p>
                        <Link to='/'>Back to home</Link>
                    </div>
                )}

                {!isLoading && allRecipes && (
                    <div className='all-recipes-page'>
                        <h2 className='all-recipes-title'>
                            <Link to={`/user/${allRecipes.user.username}`}>{allRecipes.user.username}</Link>
                            {`'s Recipes `}({allRecipes.total})
                        </h2>

                        {allRecipes.recipes.length === 0 ? (
                            <p>
                                {allRecipes.total === 0 ? (
                                    'No recipes yet...'
                                ) : (
                                    <>
                                        No recipes on this page. <Link to='?page=1'>Go to the first page.</Link>
                                    </>
                                )}
                            </p>
                        ) : (
                            <div className='recipe-grid'>
                                {allRecipes.recipes.map((recipe) => (
                                    <MediumRecipeCard key={recipe.id} recipe={recipe} />
                                ))}
                            </div>
                        )}

                        {allRecipes.totalPages > 1 && (
                            <nav className='pagination' aria-label='Pagination'>
                                <button onClick={() => goToPage(page - 1)} disabled={page <= 1}>
                                    Previous
                                </button>
                                <span>
                                    Page {page} of {allRecipes.totalPages}
                                </span>
                                <button onClick={() => goToPage(page + 1)} disabled={page >= allRecipes.totalPages}>
                                    Next
                                </button>
                            </nav>
                        )}
                    </div>
                )}
            </div>
        );
}
