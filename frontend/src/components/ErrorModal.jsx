import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function ErrorModal({ error }) {
    const { logout } = useAuth();
    const navigate = useNavigate();

    console.log(error);

    return (
        <>
            <h1>Error</h1>
            <p>{error}</p>
        </>
    );
}
