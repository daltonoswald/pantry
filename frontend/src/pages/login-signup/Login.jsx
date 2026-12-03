import Header from '../../components/header/Header';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useEffect, useState } from 'react';
import vegetablesImg from '../../assets/temp-stock-photos/vegetables.jpg';
import './login-signup.css';
import { useToast } from '../../components/toast/ToastContext';
import { useAuth } from '../../context/AuthContext';
import PageTitle from '../../components/PageTitle';
import { API_URL, apiFetch } from '../../utils/api.js';

export default function Login() {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();
    const { showToast } = useToast();
    const { login, isLoggedIn } = useAuth();
    const from = location.state?.from || '/';

    useEffect(() => {
        if (isLoggedIn) navigate(from, { replace: true });
    }, [isLoggedIn, from, navigate]);

    const handleSubmit = async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        setIsSubmitting(true);

        const { ok, data } = await apiFetch('/user/log-in', {
            method: 'POST',
            body: {
                username: form.username.value,
                password: form.password.value,
            },
        });

        setIsSubmitting(false);
        if (ok) login(data.token, data.user.username);
        else showToast(data.message || data.error, { type: 'error', duration: 5000 });
    };

    return (
        <div className='app'>
            <PageTitle title='Log in' />
            <Header />
            <div className='login-container'>
                <div className='login-column-left'>
                    <img className='login-image' src={vegetablesImg} />
                </div>
                <div className='login-column-right'>
                    <form className='login-form' onSubmit={handleSubmit}>
                        <h3 className='login-brand'>Welcome Back</h3>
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
                            <button className='submit-button' type='submit' disabled={isSubmitting}>
                                Log in
                            </button>
                        </div>
                        <p className='sign-up-login-link'>
                            New to Pantry?{' '}
                            <Link to='/sign-up' state={location.state}>
                                Sign up
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
