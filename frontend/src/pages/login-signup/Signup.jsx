import Header from '../../components/header/Header';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import doughImg from '../../assets/temp-stock-photos/dough.jpg';
import './login-signup.css';
import { useToast } from '../../components/toast/ToastContext';
import { useAuth } from '../../context/AuthContext';
import PageTitle from '../../components/PageTitle';
import { API_URL, apiFetch } from '../../utils/api.js';

export default function Signup() {
    const navigate = useNavigate();
    const location = useLocation();
    const { showToast } = useToast();
    const { isLoggedIn } = useAuth();
    const from = location.state?.from || '/';

    useEffect(() => {
        if (isLoggedIn) navigate(from, { replace: true });
    }, [isLoggedIn, from, navigate]);

    // const handleSubmit = async (event) => {
    //     event.preventDefault();
    //     const signupData = {
    //         name: event.target.name.value,
    //         username: event.target.username.value,
    //         email: event.target.email.value,
    //         password: event.target.password.value,
    //         confirm_password: event.target.confirm_password.value,
    //         bio: event.target.bio.value,
    //     }
    //     try {
    //         const response = await fetch(`${API_URL}/user/sign-up`, {
    //             method: "POST",
    //             headers: {
    //                 "Content-Type": "application/json",
    //             },
    //             body: JSON.stringify(signupData),
    //             mode: "cors",
    //         });
    //         const data = await response.json();

    //         if (response.ok) {
    //             showToast(data.message || 'Account created. Please log in.');
    //             navigate('/login', { state: location.state });
    //         } else {
    //             console.error("Error requesting authentication:", data.message);
    //             showToast(data.message || data.error, { type: 'error', duration: 5000 });
    //         }
    //     } catch (error) {
    //         console.error('Error requesting authentication:', error)
    //         showToast('Could not sign up. Please try again.', { type: 'error' });
    //     }
    // }

    const handleSubmit = async (event) => {
        event.preventDefault();
        const controller = new AbortController();
        const signal = controller.signal;
        try {
            const { ok, status, data } = await apiFetch(`/user/sign-up`, {
                method: 'POST',
                body: {
                    name: event.target.name.value,
                    username: event.target.username.value,
                    email: event.target.email.value,
                    password: event.target.password.value,
                    confirm_password: event.target.confirm_password.value,
                    bio: event.target.bio.value,
                },
                signal,
            });

            if (ok) {
                showToast(data.message || 'Account created. Please log in.');
                navigate('/login', { state: location.state });
            } else {
                console.error('Error requesting authentication:', data.message);
                showToast(data.message || data.error, { type: 'error', duration: 5000 });
            }
        } catch (error) {
            console.error('Error requesting authentication:', error);
            showToast('Could not sign up. Please try again.', { type: 'error' });
        }
    };

    return (
        <div className="app">
            <PageTitle title="Sign up" />
            <Header />
            <div className="signup-container">
                <div className="signup-column-left">
                    <img className="signup-image" src={doughImg} />
                </div>
                <div className="signup-column-right">
                    <form className="signup-form" onSubmit={handleSubmit}>
                        <h3 className="signup-brand">Pantry</h3>
                        <div className="form-group">
                            <label htmlFor="username" className="form-label">
                                Username
                            </label>
                            <input type="text" id="username" name="username" placeholder="Username" className="form-input" required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="email" className="form-label">
                                E-Mail
                            </label>
                            <input type="text" id="email" name="email" placeholder="example@email.com" className="form-input" required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="name" className="form-label">
                                Full Name
                            </label>
                            <input type="text" id="id" name="name" className="form-input" placeholder="Full Name" required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="password" className="form-label">
                                Password
                            </label>
                            <input type="password" id="password" name="password" minLength={8} className="form-input" required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="confirm_password" className="form-label">
                                Confirm Password
                            </label>
                            <input type="password" id="confirm_password" name="confirm_password" minLength={8} className="form-input" required />
                        </div>
                        <div className="form-group">
                            <label htmlFor="bio" className="form-label">
                                Bio
                            </label>
                            <textarea id="bio" name="bio" className="form-input" rows={5} cols={40} />
                        </div>
                        <div className="form-group">
                            <button className="submit-button" type="submit">
                                Sign up
                            </button>
                        </div>
                        <p className="sign-up-login-link">
                            New to Pantry?{' '}
                            <Link to="/login" state={location.state}>
                                Log in
                            </Link>
                        </p>
                    </form>
                </div>
            </div>
        </div>
    );
}
