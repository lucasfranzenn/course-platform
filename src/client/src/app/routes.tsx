import { createBrowserRouter } from 'react-router'
import App from './App'
import CheckoutPage from '../pages/CheckoutPage'
import CoursePage from '../pages/CoursePage'
import CoursesPage from '../pages/CoursesPage'
import HomePage from '../pages/HomePage'
import LoginPage from '../pages/LoginPage'
import ManageAdminsPage from '../pages/ManageAdminsPage'
import ManageCourseContentPage from '../pages/ManageCourseContentPage'
import ManageCoursesPage from '../pages/ManageCoursesPage'
import NotFoundPage from '../pages/NotFoundPage'
import ProfilePage from '../pages/ProfilePage'
import RegisterPage from '../pages/RegisterPage'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'courses', element: <CoursesPage /> },
      { path: 'courses/:courseId', element: <CoursePage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      { path: 'checkout', element: <CheckoutPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: 'admin/courses', element: <ManageCoursesPage /> },
      { path: 'admin/courses/:courseId/content', element: <ManageCourseContentPage /> },
      { path: 'admin/admins', element: <ManageAdminsPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
