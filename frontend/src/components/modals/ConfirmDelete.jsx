import { MdDelete } from 'react-icons/md';
import { useNavigate } from 'react-router-dom';
import { useToast } from '../toast/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { API_URL, apiFetch } from '../../utils/api.js';
import { useState } from 'react';

export default function ConfirmDelete({ isDeleteModalOpen, setIsDeleteModalOpen, onClose, recipe }) {
    const { showToast } = useToast();
    const { token, refreshUser } = useAuth();
    const navigate = useNavigate();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleDeleteRecipe = async () => {
        setIsSubmitting(true);

        const { ok, data } = await apiFetch(`/recipe/delete/${recipe.id}`, {
            method: 'POST',
            token,
            body: { recipeToDelete: recipe.id },
        });

        setIsSubmitting(false);
        if (ok) {
            showToast(data.message);
            refreshUser();
            navigate('/');
        } else showToast(data.message || data.error, { type: 'error', duration: 5000 });
    };

    function handleCloseModal() {
        setIsDeleteModalOpen(false);
    }

    if (!isDeleteModalOpen) return null;

    return (
        <div className='recipe-confirm-delete-modal' onClick={onClose}>
            <div className='recipe-confirm-delete-modal-content' onClick={(e) => e.stopPropagation()}>
                <MdDelete className='confirm-delete-icon' />
                <h3>Delete this Recipe?</h3>
                <p>This will permanently delete your recipe '{recipe.title}' from your collection and from Pantry.</p>
                <p>This action cannot be undone.</p>
                <div className='confirm-delete-button-container'>
                    <button className='cancel-delete-button' onClick={handleCloseModal}>
                        Cancel
                    </button>
                    <button className='confirm-delete-button' onClick={handleDeleteRecipe} disabled={isSubmitting}>
                        Confirm
                    </button>
                </div>
            </div>
        </div>
    );
}
