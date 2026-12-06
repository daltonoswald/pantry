import { useState } from 'react';
import { updateProfile } from '../../utils/utility';
import Alert from '../modals/Alert';
import { useToast } from '../toast/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api';

export default function EditProfile({ profileData, openEditProfile, onClose, onSaved }) {
    const [isSaving, setIsSaving] = useState(false);
    const { showToast } = useToast();
    const { token } = useAuth();

    const handleSubmitEditProfile = async (e) => {
        e.preventDefault();
        const form = e.currentTarget;
        const name = form.name.value;
        const bio = form.bio.value;
        setIsSaving(true);

        const { ok, data } = await apiFetch('/user/edit-profile', {
            method: 'PUT',
            token,
            body: { name, bio },
        });

        setIsSaving(false);
        if (ok) {
            showToast(data.message);
            onSaved({ name: data.user?.name ?? name, bio: data.user?.bio ?? bio });
            onClose();
        } else {
            showToast(data.errors?.[0]?.msg || data.message || 'Failed to update profile.');
        }
    };

    if (!openEditProfile) return null;

    return (
        <div className='edit-profile-modal' onClick={onClose}>
            <div className='edit-profile-modal-content' onClick={(e) => e.stopPropagation()}>
                <button className='modal-close-button' onClick={onClose}>
                    &times;
                </button>
                <form className='edit-profile-form' onSubmit={handleSubmitEditProfile}>
                    <div className='form-group'>
                        <label htmlFor='name' className='form-label'>
                            Name
                        </label>
                        <input
                            type='text'
                            id='name'
                            name='name'
                            className='form-input'
                            placeholder={profileData.name}
                            defaultValue={profileData.name}
                            required
                        />
                    </div>
                    <div className='form-group'>
                        <label htmlFor='bio' className='form-label'>
                            Bio
                        </label>
                        <input
                            type='text'
                            id='bio'
                            name='bio'
                            className='form-input'
                            placeholder={profileData.bio}
                            defaultValue={profileData.bio}
                            required
                        />
                    </div>
                    <div className='form-group modal-submit-container'>
                        <button className='submit-button modal-submit-button' type='submit' disabled={isSaving}>
                            Save
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
