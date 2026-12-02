import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import ErrorPage from '../../components/errorPage/ErrorPage';

export default function RouteError() {
    const error = useRouteError();
    console.error(error);
    return <ErrorPage status={isRouteErrorResponse(error) ? error.status : 500} />;
}
