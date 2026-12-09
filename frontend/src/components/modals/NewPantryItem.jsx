import { useState } from 'react';
import { useToast } from '../toast/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api.js';

export default function NewPantryItem({ isOpen, setIsModalOpen, onClose }) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { showToast } = useToast();
    const { token, refreshUser } = useAuth();

    async function handleSubmitPantryItem(e) {
        e.preventDefault();
        const item = e.target.item.value.trim();
        if (!item) {
            showToast('Please enter an item.', { type: 'error' });
            return;
        }
        setIsSubmitting(true);
        const { ok, data } = await apiFetch('/pantry/new-item', {
            method: 'POST',
            token,
            body: { item },
        });
        setIsSubmitting(false);

        if (ok) {
            showToast(data.message);
            refreshUser();
            setIsModalOpen(false);
        } else showToast(data.message || data.error, { type: 'error', duration: 5000 });
    }

    if (!isOpen) return null;

    return (
        <div className='new-pantry-item-modal' onClick={onClose}>
            <div className='new-pantry-item-modal-content' onClick={(e) => e.stopPropagation()}>
                <button className='modal-close-button' onClick={onClose}>
                    &times;
                </button>
                <form className='new-pantry-item-form' onSubmit={handleSubmitPantryItem}>
                    <div className='form-group'>
                        <label htmlFor='formItem' className='form-label'>
                            Add To Your Pantry
                        </label>
                        <input type='text' id='item' name='item' placeholder='Item' className='form-input' required />
                    </div>
                    <div className='form-group modal-submit-container'>
                        <button className='submit-button modal-submit-button' type='submit' disabled={isSubmitting}>
                            Add
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
