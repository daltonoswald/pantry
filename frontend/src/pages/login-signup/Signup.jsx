import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Header from '../../components/header/Header';
import PageTitle from '../../components/PageTitle';
import { useToast } from '../../components/toast/ToastContext';
import { useAuth } from '../../context/AuthContext';
import { apiFetch } from '../../utils/api.js';
import doughImg from '../../assets/temp-stock-photos/dough.webp';
import './login-signup.css';

export default function Signup() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { showToast } = useToast();
    const { isLoggedIn } = useAuth();
    const from = location.state?.from || '/';

    useEffect(() => {
        if (isLoggedIn) navigate(from, { replace: true });
    }, [isLoggedIn, from, navigate]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        setIsSubmitting(true);

        const { ok, data } = await apiFetch('/user/sign-up', {
            method: 'POST',
            body: {
                name: form.name.value,
                username: form.username.value,
                email: form.email.value,
                password: form.password.value,
                confirm_password: form.confirm_password.value,
                bio: form.bio.value,
            },
        });

        setIsSubmitting(false);
        if (ok) {
            showToast(data.message || 'Account created. Please log in.');
            navigate('/login', { state: location.state });
        } else showToast(data.message || data.error, { type: 'error', duration: 5000 });
    };

    return (
        <div className='app'>
            <PageTitle title='Sign up' />
            <Header />
            <div className='signup-container'>
                <div className='signup-column-left'>
                    <img className='signup-image' src={doughImg} />
                </div>
                <div className='signup-column-right'>
                    <form className='signup-form' onSubmit={handleSubmit}>
                        <h3 className='signup-brand'>Pantry</h3>
                        <div className='form-group'>
                            <label htmlFor='username' className='form-label'>
                                Username
                            </label>
                            <input
                                type='text'
                                id='username'
                                name='username'
                                placeholder='Username'
                                className='form-input'
                                required
                            />
                        </div>
                        <div className='form-group'>
                            <label htmlFor='email' className='form-label'>
                                E-Mail
                            </label>
                            <input
                                type='email'
                                id='email'
                                name='email'
                                placeholder='example@email.com'
                                className='form-input'
                                required
                            />
                        </div>
                        <div className='form-group'>
                            <label htmlFor='name' className='form-label'>
                                Full Name
                            </label>
                            <input
                                type='text'
                                id='name'
                                name='name'
                                className='form-input'
                                placeholder='Full Name'
                                required
                            />
                        </div>
                        <div className='form-group'>
                            <label htmlFor='password' className='form-label'>
                                Password
                            </label>
                            <input
                                type='password'
                                id='password'
                                name='password'
                                minLength={8}
                                className='form-input'
                                required
                            />
                        </div>
                        <div className='form-group'>
                            <label htmlFor='confirm_password' className='form-label'>
                                Confirm Password
                            </label>
                            <input
                                type='password'
                                id='confirm_password'
                                name='confirm_password'
                                minLength={8}
                                className='form-input'
                                required
                            />
                        </div>
                        <div className='form-group'>
                            <label htmlFor='bio' className='form-label'>
                                Bio
                            </label>
                            <textarea id='bio' name='bio' className='form-input' rows={5} cols={40} />
                        </div>
                        <div className='form-group'>
                            <button className='submit-button' type='submit' disabled={isSubmitting}>
                                Sign up
                            </button>
                        </div>
                        <p className='sign-up-login-link'>
                            Already have an account?{' '}
                            <Link to='/login' state={location.state}>
                                Log in
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
