import { API_URL, apiFetch } from '../utils/api';

const capFirst = (item) => {
    return item.charAt(0).toUpperCase() + item.slice(1);
};

const updateProfile = async (editData) => {
    const token = localStorage.getItem('pantryAuthToken');

    try {
        const response = await fetch(`${API_URL}/user/edit-profile`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify(editData),
            mode: 'cors',
        });

        const data = await response.json();

        if (response.ok) {
            // console.log(data);
            return { success: true, message: data.message };
        } else {
            console.error('Error:', data.message);
            return { success: false, message: data.message };
        }
    } catch (error) {
        console.error('Error updating profile', error);
        return { success: false, message: 'An error occured.' };
    }
};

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

export { capFirst, updateProfile, toggleFavoriteRecipe };
