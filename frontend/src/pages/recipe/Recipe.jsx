import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import RecipeFavorite from './RecipeFavorite';
import Header from '../../components/header/Header';
import IsLoadingPage from '../../components/modals/IsLoadingPage.jsx';
import ErrorPage from '../../components/errorPage/ErrorPage.jsx';
import ConfirmDelete from '../../components/modals/ConfirmDelete';
import PageTitle from '../../components/PageTitle';
import { apiFetch } from '../../utils/api.js';
import { useAuth } from '../../context/AuthContext';
import { format } from 'date-fns';
import kitchenImg from '../../assets/temp-stock-photos/kitchen.webp';
import { GoShareAndroid } from 'react-icons/go';
import { MdDelete, MdModeEdit } from 'react-icons/md';
import './recipe.styles.css';

export default function Recipe() {
    const params = useParams();
    const [isLoading, setIsLoading] = useState(true);
    const [recipeData, setRecipeData] = useState();
    const [error, setError] = useState(null);
    const [retryKey, setRetryKey] = useState(0);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [isAuthor, setIsAuthor] = useState(false);
    const { token } = useAuth();

    useEffect(() => {
        const controller = new AbortController();

        const getRecipe = async () => {
            try {
                const { ok, status, data } = await apiFetch(`/recipe/${params.recipeId}`, {
                    method: 'POST',
                    token,
                    body: { recipeToFind: params.recipeId },
                    signal: controller.signal,
                });
                if (!ok) {
                    setError({ status, message: data.error || data.message });
                } else {
                    setRecipeData({ ...data.recipeData, isFavorited: !!data.isFavorited });
                    setIsAuthor(!!data.isAuthor);
                }
            } catch (err) {
                if (err.name !== 'AbortError') console.error(err);
            } finally {
                if (!controller.signal.aborted) setIsLoading(false);
            }
        };

        getRecipe();
        return () => controller.abort();
    }, [params.recipeId, token, retryKey]);

    const handleIsDeleteModalOpen = () => {
        setIsDeleteModalOpen(!isDeleteModalOpen);
    };

    const handleCloseDeleteModal = () => setIsDeleteModalOpen(false);

    const handleCompleteStep = (e) => {
        e.currentTarget.classList.toggle('step-completed');
    };

    if (isLoading) return <IsLoadingPage />;

    if (error) {
        const notFound = error.status === 404;
        return (
            <ErrorPage
                status={error.status}
                title={notFound ? 'Recipe not found.' : undefined}
                message={notFound ? `We couldn't find that recipe. It may have been deleted.` : undefined}
                onRetry={notFound ? undefined : () => setRetryKey((key) => key + 1)}
            />
        );
    }

    if (!isLoading) {
        return (
            <div className='app'>
                <PageTitle title={recipeData.title} />
                <Header />
                <div className='recipe-page'>
                    <div className='recipe-image-container'>
                        <img
                            src={recipeData.image || kitchenImg}
                            alt='recipe image'
                            className='recipe-background-image'
                        />
                        <div className='recipe-text-overlay'>
                            <h2>{recipeData.title}</h2>
                            <p>{recipeData.description}</p>
                        </div>
                    </div>
                    <div className='recipe-info-bar'>
                        <div className='recipe-info-left'>
                            <div className='recipe-info-col'>
                                <div className='recipe-cook-time'>
                                    <p className='recipe-info-label'>COOK TIME</p>
                                    <p className='recipe-info-data'>{recipeData.cookTime} mins</p>
                                </div>
                            </div>
                            <div className='recipe-info-col'>
                                <div className='recipe-servings'>
                                    <p className='recipe-info-label'>SERVINGS</p>
                                    {recipeData.servings > 1 && (
                                        <p className='recipe-info-data'>{recipeData.servings} portions</p>
                                    )}
                                    {recipeData.servings === 1 && (
                                        <p className='recipe-info-data'>{recipeData.servings} portion</p>
                                    )}
                                </div>
                            </div>
                            <div className='recipe-info-col'>
                                <div className='recipe-date'>
                                    <p className='recipe-info-label'>POSTED</p>
                                    <p className='recipe-info-data'>{format(recipeData.createdAt, 'MMMM dd, yyyy')}</p>
                                </div>
                            </div>
                            {recipeData.createdAt !== recipeData.updatedAt && (
                                <div className='recipe-info-col'>
                                    <div className='recipe-date'>
                                        <p className='recipe-info-label'>LAST UPDATED</p>
                                        <p className='recipe-info-data'>
                                            {format(recipeData.createdAt, 'MMMM dd, yyyy')}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                        <div className='recipe-info-right'>
                            {isAuthor && (
                                <>
                                    <div className='recipe-info-edit'>
                                        <MdModeEdit className='edit-icon icon-link' />
                                    </div>
                                    <div className='recipe-info-delete'>
                                        <MdDelete className='delete-icon icon-link' onClick={handleIsDeleteModalOpen} />
                                    </div>
                                </>
                            )}
                            <RecipeFavorite recipe={recipeData} isAuthor={isAuthor} />
                            <div className='recipe-info-share'>
                                <GoShareAndroid
                                    className='share-icon icon-link'
                                    color='black'
                                    onClick={() => navigator.clipboard.writeText(window.location.href)}
                                />
                            </div>
                        </div>
                    </div>
                    <div className='recipe-instructions'>
                        <div className='recipe-ingredients'>
                            <h2 className='recipe-ingredients-title'>Ingredients</h2>
                            <div className='recipe-ingredient-list'>
                                {recipeData.ingredients.map((item) => (
                                    <label className='recipe-ingredient' key={item.id}>
                                        <input type='checkbox' />
                                        <span>
                                            {item.quantity} {item.measurement}{' '}
                                            <Link to={`/search?q=${item.ingredient.name}&t=all`}>
                                                {item.ingredient.name}
                                            </Link>
                                            {item.preparationNotes !== '' && <span>, {item.preparationNotes}</span>}
                                        </span>
                                    </label>
                                ))}
                            </div>
                        </div>
                        <div className='recipe-directions'>
                            <h2 className='recipe-directions-title'>Directions</h2>
                            <div className='recipe-direction-list'>
                                {recipeData.steps.map((step) => (
                                    <div className='recipe-step' key={step.id}>
                                        <h3 className='recipe-step-index' onClick={handleCompleteStep}>
                                            {step.order}
                                        </h3>
                                        <p>{step.step}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className='recipe-tags tag-container'>
                        {recipeData.recipeTags.map((tag) => (
                            <Link className='recipe-tag' key={tag.id} to={`/search?q=${tag.tag.name}&t=all`}>
                                {tag.tag.name}
                            </Link>
                        ))}
                    </div>
                    <ConfirmDelete
                        isDeleteModalOpen={isDeleteModalOpen}
                        setIsDeleteModalOpen={setIsDeleteModalOpen}
                        onClose={handleCloseDeleteModal}
                        recipe={recipeData}
                    />
                </div>
            </div>
        );
    }
}
