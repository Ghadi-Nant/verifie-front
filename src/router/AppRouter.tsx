import {createBrowserRouter} from 'react-router';
import App from '@/App';
import Login from '@/page/Login';
import Dashboard from '@/page/Dashboard';
//import Register from '@/page/Register';
import ForgotPassword from '@/page/ForgotPassword';
import ResetPassword from '@/page/ResetPassowrd';
import HomeDash from '@/page/dashboardPage/HomeDash';
import KeyDash from '@/page/dashboardPage/KeyDash';
import AnalysisDash from '@/page/dashboardPage/AnalysisDash';
import Profile from '@/page/Profile';
import Settings from '@/page/Settings';
import UsersDash from '@/page/dashboardPage/UsersDash';
import DevicesDash from '@/page/dashboardPage/DevicesDash';
import ActivityDash from '@/page/dashboardPage/ActivityDash';

import ProtectedRoute from '@/components/ProtectedRoute';

const router = createBrowserRouter([
    {
        path: "/",
        element: <App />,
        children: [
            {
                index: true,
                element: <Login/>,
            },
            {
                path: 'forgot-password',
                 element: <ForgotPassword />,
            },
            /*{
                path: 'register',
                element: <Register />,
            },*/
            {
                path: 'reset-password',
                element: <ResetPassword />,
            },
            {
                element: <ProtectedRoute />,
                children: [
                    {
                        path: 'dashboard',
                        element: <Dashboard />,
                        children: [
                            {
                                index: true,
                                element: <HomeDash />
                            },
                            {
                                path: 'keys',
                                element: <KeyDash />
                            },
                            {
                                path: 'analyses',
                                element: <AnalysisDash />
                            },
                            {
                                path: 'users',
                                element: <UsersDash />
                            },
                            {
                                path: 'devices',
                                element: <DevicesDash />
                            },
                            {
                                path: 'activity',
                                element: <ActivityDash />
                            },
                            {
                                path: 'profile',
                                element: <Profile />
                            },
                            {
                                path: 'settings',
                                element: <Settings />
                            },
                        ]
                    },
                ]
            },
        ]
    }
]);

export default router;