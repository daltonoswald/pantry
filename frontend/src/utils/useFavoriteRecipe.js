import { useState, useEffect } from 'react';
import { useToast } from '../components/toast/ToastContext';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from './api';
import useLoginRedirect from './useLoginRedirect';

export default function useFavoriteRecipe(recipe) {
    const { showToast } = useToast();
    const { token, isLoggedIn, refreshUser } = useAuth();
    const goToLogin = useLoginRedirect();
    const [isFavorited, setIsFavorited] = useState(!!recipe.isFavorited);
    const [isPending, setIsPending] = useState(false);

    useEffect(() => {
        setIsFavorited(!!recipe.isFavorited);
    }, [recipe.isFavorited]);

    const favoriteCount = recipe._count.favorites + (isFavorited ? 1 : 0) - (recipe.isFavorited ? 1 : 0);

    const toggle = async () => {
        if (!isLoggedIn) return goToLogin();
        if (isPending) return;
        const previous = isFavorited;
        setIsFavorited(!previous);
        setIsPending(true);

        const { ok, data } = await apiFetch(`/recipe/toggle-favorite/${recipe.id}`, {
            method: 'POST',
            token,
        });
        setIsPending(false);
        setIsFavorited(ok ? !!data.isFavorited : previous);
        showToast(data.message || data.error || 'Somethign went wrong.', { type: ok ? 'success' : 'error' });

        if (ok) refreshUser();
    };

    return { isFavorited, favoriteCount, isPending, toggle };
}
