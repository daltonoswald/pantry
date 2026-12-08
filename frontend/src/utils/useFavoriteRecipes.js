import { useState, useEffect } from 'react';
// import { toggleFavoriteRecipe } from './utility';
import { useToast } from '../components/toast/ToastContext';
import { useAuth } from '../context/AuthContext';
import { API_URL, apiFetch } from './api';

const toggleFavoriteRecipe = async (recipeId) => {
    const token = localStorage.getItem('pantryAuthToken');

    try {
        const response = await fetch(`${API_URL}/recipe/toggle-favorite/${recipeId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            mode: 'cors',
        });

        const data = await response.json();

        if (response.ok) {
            return {
                success: true,
                isFavorited: data.isFavorited,
                message: data.message,
            };
        } else {
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('Error toggling favorite:', error);
        return { success: false, message: 'An error occured.' };
    }
};

export default function useFavoriteRecipe(recipe) {
    const { token, showToast } = useToast();
    const { refreshUser } = useAuth();
    const [isFavorited, setIsFavorited] = useState(!!recipe.isFavorited);
    const [isPending, setIsPending] = useState(false);

    useEffect(() => {
        setIsFavorited(!!recipe.isFavorited);
    }, [recipe.isFavorited]);

    const favoriteCount = recipe._count.favorites + (isFavorited ? 1 : 0) - (recipe.isFavorited ? 1 : 0);

    const toggle = async () => {
        if (isPending) return;
        const previous = isFavorited;
        setIsFavorited(!previous);
        setIsPending(true);

        const result = await toggleFavoriteRecipe(recipe.id);

        setIsPending(false);
        setIsFavorited(result.success ? result.isFavorited : previous);
        showToast(result.message, { type: result.success ? 'success' : 'error' });

        if (result.success) refreshUser();
    };

    return { isFavorited, favoriteCount, toggle };
}
