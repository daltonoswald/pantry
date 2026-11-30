import Header from '../header/Header';
import PageTitle from '../PageTitle';

export default function IsLoadingPage() {
    return (
        <div className="app">
            <PageTitle title="Loading... | Pantry" />
            <Header />
            <div className="spinner-container">
                <div className="loading-spinner"></div>
            </div>
        </div>
    );
}
