import Header from '../../components/header/Header';
import PageTitle from '../../components/PageTitle';
import MediumRecipeCard from '../../components/recipe-cards/MediumRecipeCard';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useEffect, useState } from 'react';
import { API_URL } from '../../utils/api.js';
import './profileAllRecipes.styles.css';
import IsLoadingPage from '../../components/modals/IsLoadingPage.jsx';

const PAGE_SIZE = 8;


export default function ProfileAllRecipes() {
    const { username } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const page = Math.max(parseInt(searchParams.get('page')) || 1, 1);
    const { token } = useAuth();

    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const controller = new AbortController();

        const getRecipes = async () => {
            setIsLoading(true);
            setError(null);
            setData(null);

            try {
                const response = await fetch(`${API_URL}/recipe/by-user/${encodeURIComponent(username)}?page=${page}&limit=${PAGE_SIZE}`, {
                    headers: token ? { Authorization: `Bearer ${token}` } : {},
                    signal: controller.signal,
                });
                const result = await response.json();
                if (!response.ok) {
                    setError({ status: response.status, text: result.error || 'Something went wrong. Please try again.' });
                } else {
                    setData(result);
                }
            } catch (err) {
                if (err.name === 'AbortError') return;
                setError({ status: 0, text: 'Could not reach the server. Please try again.'})
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        };

        getRecipes();
        return () => controller.abort();
    }, [username, page, token]);

    const goToPage = (n) => {
        setSearchParams({ page: n });
        window.scrollTo({ top: 0 });
    };

    const displayName = data?.user.username ?? username;
    const title = `${displayName}'s recipes${page > 1 ? ` (page ${page})` : ''}`;

    if (isLoading) return (
        <IsLoadingPage />
    )

    if (!isLoading) return (
        <div className='app'>
            <PageTitle title={title} />
            <Header />

            {!isLoading && error && (
                <div className='all-recipes-error'>
                    <h2>{error.status === 404 ? 'User not found.' : 'Something went wrong.'}</h2>
                    <p>{error.text}</p>
                    <p>Return to <Link to={`/user/${username}`}>{username}</Link>{`'s Profile.`}</p>
                    <Link to='/'>Back to home</Link>
                </div>
            )}

            {!isLoading && data && (
                <div className='all-recipes-page'>
                    <h2 className='all-recipes-title'>
                        <Link to={`/user/${data.user.username}`}>{data.user.username}</Link>
                        {`'s Recipes `}({data.total})
                    </h2>

                    {data.recipes.length === 0 ? (
                        <p>
                            {data.total === 0
                                ? 'No recipes yet...'
                                : <>No recipes on this page. <Link to='?page=1'>Go to the first page.</Link></>}
                        </p>
                    ) : (
                        <div className='recipe-grid'>
                            {data.recipes.map(recipe => (
                                <MediumRecipeCard key={recipe.id} recipe={recipe} />
                            ))}
                        </div>
                    )}

                    {data.totalPages > 1 && (
                        <nav className='pagination' aria-label='Pagination'>
                            <button onClick={() => goToPage(page - 1)} disabled={page <= 1}>Previous</button>
                            <span>Page {page} of {data.totalPages}</span>
                            <button onClick={() => goToPage(page + 1)} disabled={page >= data.totalPages}>Next</button>
                        </nav>
                    )}
                </div>
            )}
        </div>
    )
}