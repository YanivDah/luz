import { useEffect, useState } from 'react';
import type { CurrentOwner } from '../types/currentOwner';
import { useNavigate } from 'react-router';
import type { OwnerAppointment } from '../types/ownerAppointment';
import './OwnerDashboard.css';

function OwnerDashboard() {
    const [currentOwner, setCurrentOwner] = useState<CurrentOwner | null>(null);
    const [appointments, setAppointments] = useState<OwnerAppointment[]>([]);
    const [loadedBusinessId, setLoadedBusinessId] = useState<number | null>(null);
    const [appointmentsError, setAppointmentsError] = useState<string | null>(null);
    const [logoutError, setLogoutError] = useState<string | null>(null);
    const [cancellingAppointmentId, setCancellingAppointmentId] = useState<number | null>(null);
    const [cancelError, setCancelError] = useState<string | null>(null);
    const navigate = useNavigate();
    const [statusFilter, setStatusFilter] =
        useState<'ALL' | 'CONFIRMED' | 'CANCELLED'>('ALL');
    const [dateFilter, setDateFilter] =
        useState<string>(() => formatDate(new Date().toISOString()));
    
    useEffect(() => {
        const controller = new AbortController();

        fetch('/api/auth/me', {
            signal: controller.signal
        })
            .then(response => {
                if (response.status === 401) {
                    navigate('/signin', { replace: true });
                    return null;
                }
                if (!response.ok) {
                    throw new Error('Failed to load current owner');
                }
                return response.json();
            })
            .then((data: CurrentOwner | null) => {
                if (data !== null && !controller.signal.aborted) {
                setCurrentOwner(data);
                }
            })
            .catch(error => {
                if (error.name !== 'AbortError') {
                    console.error(error);
                }
            });

        return () => controller.abort();
    }, [navigate]);

    useEffect(() => {
        if (currentOwner === null) {
            return;
        }

        const controller = new AbortController();

        fetch(`/api/businesses/${currentOwner.businessId}/appointments`, {
            signal: controller.signal
        })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Failed to load appointments');
                }

                return response.json();
            })
            .then((data: OwnerAppointment[]) => {
                if (!controller.signal.aborted) {
                    setAppointments(data);
                }
            })
            .catch(error => {
                if (error.name !== 'AbortError') {
                    console.error(error);
                    setAppointmentsError('Could not load appointments. Please try again.');
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setLoadedBusinessId(currentOwner?.businessId);
                }
            });

        return () => controller.abort();
    }, [currentOwner]);

    function formatDate(instant: string): string {
        return new Date(instant).toLocaleDateString('en-CA', {
            timeZone: 'Asia/Jerusalem',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit'
        });
    }

    function formatTime(instant: string): string {
        return new Date(instant).toLocaleTimeString('en-GB', {
            timeZone: 'Asia/Jerusalem',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    const isLoadingAppointments =
        currentOwner !== null &&
        loadedBusinessId !== currentOwner.businessId;
    
    async function handleLogout() {
        setLogoutError(null);
        try {
            const csrfResponse = await fetch('/api/csrf');

            if (!csrfResponse.ok) {
                throw new Error('Failed to fetch CSRF token');
            }

            const csrfData = await csrfResponse.json();

            const logoutResponse = await fetch('/logout', {
                method: 'POST',
                headers: {
                    [csrfData.headerName]: csrfData.token
                }
            });

            if (!logoutResponse.ok) {
                throw new Error('Logout failed');
            }

            navigate('/signin', { replace: true });

        } catch (error) {
            console.error('Logout failed:', error);
            setLogoutError('Could not logout. Please try again.');
        }
    }

    async function handleCancelAppointment(appointmentId: number) {

        if(cancellingAppointmentId !== null) {
            return;
        }

        setCancellingAppointmentId(appointmentId);
        setCancelError(null);
        
        try {
            const csrfResponse = await fetch('/api/csrf');

            if (!csrfResponse.ok) {
                throw new Error('Failed to fetch CSRF token');
            }

            const csrf = await csrfResponse.json();

            const response = await fetch(
                `/api/businesses/${currentOwner?.businessId}/appointments/${appointmentId}/cancel`,
                {
                    method: 'PATCH',
                    headers: {
                        [csrf.headerName]: csrf.token,
                    },
                }
            );

            if (!response.ok) {
                throw new Error('Failed to cancel appointment');
            }

            setAppointments((previousAppointments) =>
                previousAppointments.map((appointment) =>
                    appointment.id === appointmentId
                        ? { ...appointment, status: 'CANCELLED' }
                        : appointment
                )
            );

        } catch (error) {
            console.error('Cancellation failed:', error);
            setCancelError('Could not cancel appointment. Please try again.');
        } finally {
            setCancellingAppointmentId(null);
        }
    }

    const filteredAppointments = appointments.filter(appointment => {
        const matchesStatus =
            statusFilter === 'ALL' ||
            appointment.status === statusFilter;

        const matchesDate =
            dateFilter === '' ||
            formatDate(appointment.startTime) === dateFilter;

        return matchesStatus && matchesDate;
    }).sort((a, b) =>
        new Date(a.startTime).getTime() -
        new Date(b.startTime).getTime()
    );

    return (
        <main className="dashboard-page">
            <header className="dashboard-header">
                <div className="dashboard-brand">
                    <h1>Luz.</h1>
                    <p>Owner Dashboard</p>
                </div>

                <button
                    className="dashboard-logout-button"
                    type="button"
                    onClick={handleLogout}
                >
                    Logout
                </button>
            </header>

            {logoutError && (<p className="dashboard-error" role="alert">{logoutError}</p>)}

            {currentOwner && (
                <p className="dashboard-owner">
                    Logged in as: {currentOwner.email}
                </p>
            )}

            <h2>Appointments</h2>
            <p className="dashboard-description">
                View and manage your business appointments.
            </p>
                <section className="dashboard-filters">
                    <div className="date-filters">
                        <label htmlFor="appointment-date">Filter by date</label>

                        <input
                            id="appointment-date"
                            type="date"
                            value={dateFilter}
                            onChange={event => setDateFilter(event.target.value)}
                        />
                        <button
                            type="button"
                            onClick={() => setDateFilter(formatDate(new Date().toISOString()))}
                        >
                            Today
                        </button>

                        <button
                            type="button"
                            onClick={() => setDateFilter('')}
                        >
                            All dates
                        </button>
                    </div>

                    <div className="status-filters">
                        <button
                            type="button"
                            onClick={() => setStatusFilter('ALL')}
                            aria-pressed={statusFilter === 'ALL'}
                        >
                            All
                        </button>

                        <button
                            type="button"
                            onClick={() => setStatusFilter('CONFIRMED')}
                            aria-pressed={statusFilter === 'CONFIRMED'}
                        >
                            Confirmed
                        </button>

                        <button
                            type="button"
                            onClick={() => setStatusFilter('CANCELLED')}
                            aria-pressed={statusFilter === 'CANCELLED'}
                        >
                            Cancelled
                        </button>
                    </div>
                </section>

            <p className="dashboard-count">
                Showing: {filteredAppointments.length} appointments
            </p>
            {isLoadingAppointments && <p className="dashboard-message">Loading appointments...</p>}

            {appointmentsError && (<p className="dashboard-error" role="alert">{appointmentsError}</p>)}
            {!isLoadingAppointments &&
            !appointmentsError &&
            loadedBusinessId === currentOwner?.businessId &&
            filteredAppointments.length === 0 && (
                <p className="dashboard-message">No appointments found.</p>
            )}

            {!isLoadingAppointments && !appointmentsError &&
            filteredAppointments.map(appointment => (
                <article key={appointment.id} className="appointment-card">

                    <div className="appointment-header">
                        <div className="appointment-details">
                            <h3>{appointment.customerName}</h3>
                            <p>{appointment.serviceName}</p>
                            <p>{appointment.customerPhone}</p>
                        </div>

                        <span className={`appointment-status ${appointment.status.toLowerCase()}`}>
                            {appointment.status === 'CONFIRMED'
                                ? 'Confirmed'
                                : 'Cancelled'}
                        </span>
                    </div>

                    <div className="appointment-footer">
                        <div className="appointment-schedule">
                            <p>{formatDate(appointment.startTime)}</p>
                            <strong>
                                {formatTime(appointment.startTime)}
                                {' – '}
                                {formatTime(appointment.endTime)}
                            </strong>
                        </div>

                        {appointment.status === 'CONFIRMED' && (
                            <button
                                className="appointment-cancel-button"
                                type="button"
                                disabled={cancellingAppointmentId !== null}
                                onClick={() => handleCancelAppointment(appointment.id)}
                            >
                                {cancellingAppointmentId === appointment.id
                                    ? 'Cancelling...'
                                    : 'Cancel Appointment'}
                            </button>
                        )}
                    </div>

                </article>
            ))}
            {cancelError && (
                <p className="dashboard-error" role="alert">{cancelError}</p>
            )}
        </main>
    );
}

export default OwnerDashboard;