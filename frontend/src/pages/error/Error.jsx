import { Navigate, useNavigate, useRouteError } from 'react-router-dom';
import Header from '../../components/header/Header';
import PageTitle from '../../components/PageTitle';
import './error.styles.css';

export default function Error() {
    const error = useRouteError();
    const navigate = useNavigate();
    // console.log('e', error);
    // console.log(error.statusText);

    return (
        <div className="app">
            <PageTitle title="Error" />
            <Header />
            <div className="error-page-container">
                <h1 className="error-page-title">Error</h1>
                <p className="error-page-text">{error?.statusText || error?.message || 'There was an error retrieving the page you are looking for.'}</p>
                <button className="error-page-button" onClick={() => navigate('/')}>
                    To the homepage!
                </button>
            </div>
        </div>
    );
}
