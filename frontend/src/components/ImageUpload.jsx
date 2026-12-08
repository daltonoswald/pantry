import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { API_URL, apiFetch } from '../utils/api';
import { useToast } from './toast/ToastContext';

export default function ImageUpload({ onUpload }) {
    const [preview, setPreview] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const { token } = useAuth();
    const { showToast } = useToast();

    useEffect(() => {
        return () => {
            if (preview) URL.revokeObjectURL(preview);
        };
    }, [preview]);

    const handleFileChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        // Show local preview immediately
        setPreview(URL.createObjectURL(file));
        setIsUploading(true);

        const formData = new FormData();
        formData.append('image', file);

        const { ok, data } = await apiFetch('/recipe/upload-image', { method: 'POST', token, body: formData });

        setIsUploading(false);
        if (ok) {
            onUpload(data.imageUrl);
        } else {
            setPreview(null);
            showToast(data.message || data.error | 'Image upload failed.', { type: 'error' });
        }
    };

    return (
        <div className='form-image-upload'>
            <label>Recipe Image</label>
            <input type='file' accept='image/jpeg, image/png, image/webp' onChange={handleFileChange} />
            {isUploading && <div className='loading-spinner'></div>}
            {preview && !isUploading && (
                <img src={preview} alt='Recipe image preview' className='new-recipe-image-preview' />
            )}
        </div>
    );
}
