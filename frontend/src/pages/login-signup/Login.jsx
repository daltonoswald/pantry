import Header from '../../components/header/Header';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import vegetablesImg from '../../assets/temp-stock-photos/vegetables.jpg';
import './login-signup.css';
import { useToast } from '../../components/toast/ToastContext';
import { useAuth } from '../../context/AuthContext';
import PageTitle from '../../components/PageTitle';
import { API_URL, apiFetch } from '../../utils/api.js';

export default function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const { showToast } = useToast();
    const { login, isLoggedIn } = useAuth();
    const from = location.state?.from || '/';

    useEffect(() => {
        if (isLoggedIn) navigate(from, { replace: true });
    }, [isLoggedIn, from, navigate]);

    // const handleSubmit = async (event) => {
    //     event.preventDefault();
    //     const loginData = {
    //         username: event.target.username.value,
    //         password: event.target.password.value,
    //     };
    //     try {
    //         const response = await fetch(`${API_URL}/user/log-in`, {
    //             method: 'POST',
    //             headers: {
    //                 'Content-Type': 'application/json',
    //             },
    //             body: JSON.stringify(loginData),
    //             mode: 'cors',
    //         });
    //         const data = await response.json();

    //         if (response.ok) {
    //             login(data.token, data.user.username);
    //         } else {
    //             console.error('Error requesting authentication:', data.message);
    //             showToast(data.message || data.error, {
    //                 type: 'error',
    //                 duration: 5000,
    //             });
    //         }
    //     } catch (error) {
    //         console.error('Error requesting authentication:', error);
    //         showToast('Could not log in. Please try again.', { type: 'error' });
    //     }
    // };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const controller = new AbortController();
        const signal = controller.signal;

        try {
            const { ok, status, data } = await apiFetch(`/user/log-in`, {
                method: 'POST',
                body: {
                    username: event.target.username.value,
                    password: event.target.password.value,
                },
                signal,
            });

            if (ok) {
                login(data.token, data.user.username);
            } else {
                console.error('Error requesting authentication:', data.message);
                showToast(data.message || data.error, {
                    type: 'error',
                    duration: 5000,
                });
            }
        } catch (error) {
            console.error('Error requesting authentication:', error);
            showToast('Could not log in. Please try again.', { type: 'error' });
        }
    };

    return (
        <div className="app">
            <PageTitle title="Log in" />
            <Header />
            <div className="login-container">
                <div className="login-column-left">
                    <img className="login-image" src={vegetablesImg} />
                </div>
                <div className="login-column-right">
                    <form className="login-form" onSubmit={handleSubmit}>
                        <h3 className="login-brand">Welcome Back</h3>
                        <div className="form-group">
                            <label htmlFor="username" className="form-label">
                                Username
                            </label>
                            <input
                                type="text"
                                id="username"
                                name="username"
                                placeholder="Username"
                                className="form-input"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="password" className="form-label">
                                Password
                            </label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                minLength={8}
                                className="form-input"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <button className="submit-button" type="submit">
                                Log in
                            </button>
                        </div>
                        <p className="sign-up-login-link">
                            New to Pantry?{' '}
                            <Link to="/sign-up" state={location.state}>
                                Sign up
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
