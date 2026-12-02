import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import './error.styles.css';
import PageTitle from '../PageTitle';
import Header from '../header/Header';

export default function ErrorPage({ status, title, message, onRetry }) {
    const notFound = status === 404;
    const heading = title ?? (notFound ? 'Page not found' : 'Something went wrong');
    const text = message ?? (notFound ? "We couldn't find what you were looking for." : 'Please try again in a moment.');

    return (
        <div className='app'>
            <PageTitle title={heading} />
            <Header />
            <div className='error-page-container'>
                {status > 0 && <p className='error-page-status'>{status}</p>}
                <h1 className='error-page-title'>{heading}</h1>
                <p className='error-page-text'>{text}</p>
                <div className='error-page-actions'>
                    {onRetry && (
                        <button className='error-page-button' onClick={onRetry}>
                            Try again
                        </button>
                    )}
                    <Link to='/'>Back to home</Link>
                    <Link to='/search'>Search recipes</Link>
                </div>
            </div>
        </div>
    );
}
