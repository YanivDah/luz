import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import BookingPage from './pages/BookingPage';
import LoginPage from './pages/LoginPage';
import OwnerDashboard from './pages/OwnerDashboard';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Navigate to="/book" replace />} />
                <Route path="/book" element={<BookingPage />} />
                <Route path="/signin" element={<LoginPage />} />
                <Route path="/dashboard" element={<OwnerDashboard />} />
                <Route path="*" element={<Navigate to="/book" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;