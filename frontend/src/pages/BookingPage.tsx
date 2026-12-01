import { useState, useEffect } from 'react';
import type { Service } from '../types/service';
import './BookingPage.css';

function BookingPage() {

    const [services, setServices] = useState<Service[]>([]);
    useEffect(() => {
        fetch('/api/businesses/1/services')
            .then(response => response.json())
            .then(data => setServices(data));
    }, []);
    const [selectedService, setSelectedService] = useState<number | null>(null);
    const [selectedDate, setSelectedDate] = useState<string>('');

    const today = new Date();
    const maxDate = new Date(today);
    maxDate.setDate(maxDate.getDate() + 30);
    const minDateString = today.toLocaleDateString('en-CA');
    const maxDateString = maxDate.toLocaleDateString('en-CA');

    const [availableSlots, setAvailableSlots] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [bookingStep, setBookingStep] = useState<1 | 2>(1);
    const [customerName, setCustomerName] = useState<string>('');
    const [customerPhone, setCustomerPhone] = useState<string>('');
    const [bookingConfirmed, setBookingConfirmed] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [bookingError, setBookingError] = useState<string | null>(null);
    const [availabilityRefresh, setAvailabilityRefresh] = useState(0);

    useEffect(() => {
        if (selectedService === null || selectedDate === '') {
            return;
        }

        const controller = new AbortController();

        fetch(
            `/api/businesses/1/services/${selectedService}/availability?date=${selectedDate}`,
            { signal: controller.signal }
        )
            .then(response => {
                if(!response.ok) {
                    throw new Error('Failed to load availability');
                }
                return response.json();
            })
            .then(data => setAvailableSlots(data))
            .catch(error => {
                if (error.name !== 'AbortError') {
                    console.error(error);
                    setError('Could not load available times. Please try again.');
                    setAvailableSlots([]);
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            });

        return () => controller.abort();

    }, [selectedService, selectedDate, availabilityRefresh]);

    function formatTime(slot: string): string {
        return new Date(slot).toLocaleTimeString('he-IL', {
            timeZone: 'Asia/Jerusalem',
            hour: '2-digit',
            minute: '2-digit',
        })
    }
    const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

    const phoneDigits = customerPhone.replace(/\D/g, '');
    const isPhoneValid = phoneDigits.length >= 9;

    async function handleBooking(){
        if(selectedService === null || selectedSlot === null || isSubmitting) {
            return;
        }
        setBookingError(null);
        setIsSubmitting(true);

        try {
        const response = await fetch('/api/businesses/1/appointments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                serviceId: selectedService,
                startTime: selectedSlot,
                customerName: customerName.trim(),
                customerPhone: customerPhone.trim(),
            }),
        });
        if (response.status === 201) {
        setBookingConfirmed(true);
        } else if (response.status === 409) {
            setBookingError('This time slot is no longer available. Please choose another time.');
            setSelectedSlot(null);
            setAvailableSlots([]);
            setIsLoading(true);
            setBookingStep(1);
            setAvailabilityRefresh(prev => prev + 1);
        } else {
            setBookingError('Could not complete the booking. Please try again.');
        }
        } catch (error) {
            console.error(error);
            setBookingError('Unable to connect to the server. Please try again.');
        } finally { 
            setIsSubmitting(false);
        }
    }

    return( 
        <main className="booking-page">

            {bookingConfirmed ? (
                <section className="booking-confirmation">
                    <div className="confirmation-icon" aria-hidden="true">
                        ✓
                    </div>

                    <h1>Booking confirmed!</h1>
                    <p>Your appointment has been successfully booked.</p>

                    <div className="confirmation-details">
                        <p>Date: {selectedDate}</p>
                        <p>Time: {selectedSlot ? formatTime(selectedSlot) : ''}</p>
                    </div>
                </section>
            ) : (
                <>

            {bookingStep === 1 ? (
                <>
            <h1>Book an appointment</h1>
            <h2>Select a service</h2>
            {services.map(service => (
                <div 
                    key={service.id}
                    className={`service-card ${selectedService === service.id ? 'selected' : ''}`}>
                    <div className="service-info">
                        <h3>{service.name}</h3>
                        <p>{service.durationMinutes} minutes</p>
                    </div>
                    <p className="service-price">₪{service.price}</p>

                    <button 
                    className="service-select-button"
                    onClick={() => {
                            if (selectedService === service.id) {
                                return;
                            }
                            setSelectedService(service.id);
                            setSelectedSlot(null);
                            setAvailableSlots([]);
                            setIsLoading(selectedDate !== '');
                            setError(null);}}>
                        {selectedService === service.id ? 'selected' : 'select'}
                    </button>
                </div>
            ))}

            <h2>Select a date</h2>
            <input
                className="booking-date"
                type="date"
                value={selectedDate}
                min={minDateString}
                max={maxDateString}
                onChange={event => {
                    setSelectedDate(event.target.value);
                    setSelectedSlot(null);
                    setAvailableSlots([]);
                    setIsLoading(selectedService !== null && event.target.value !== '');
                    setError(null);
                }}
            />
            <h2>Select a time</h2>
            {bookingError &&
            ( <p className="booking-error"
             role="alert">{bookingError}</p>)}
            {isLoading && <p>Loading available times...</p>}
            {error && <p className="booking-error" 
            role="alert">{error}</p>}

            {selectedService !== null && selectedDate !== '' && !isLoading && !error && availableSlots.length === 0 && (
                <p>No available times for this service on this date.</p>
            )}
            <div className="time-slots">
                {availableSlots.map(slot => (
                    <button 
                        key={slot}
                        className={`time-slot ${selectedSlot === slot ? 'selected' : ''}`}
                        onClick={() => setSelectedSlot(slot)}
                        aria-pressed={selectedSlot === slot}>
                        {formatTime(slot)}
                    </button>
                ))}
            </div>
            <button 
            className="booking-primary-button"
            disabled={selectedService === null || selectedDate === '' || selectedSlot === null}
            onClick={() => setBookingStep(2)}>
                Continue
            </button>
            
            </>
            ) : (
                <section
                className="booking-form"> 
                    <h1>Complete your booking</h1>
                    <p>Enter your details to confirm the appointment.</p>

                    <div className="booking-field">
                        <label htmlFor="customer-name">Full name</label>
                        <input
                            id="customer-name"
                            type="text"
                            placeholder="Your name"
                            value={customerName}
                            onChange={event => setCustomerName(event.target.value)}
                        />
                    </div>

                    <div className="booking-field">
                        <label htmlFor="customer-phone">Phone number</label>
                        <input
                            id="customer-phone"
                            type="tel"
                            placeholder="050-0000000"
                            value={customerPhone}
                            onChange={event => setCustomerPhone(event.target.value)}
                        />
                    </div>
                      
                    <div className="booking-actions">
                        <button
                            className="booking-primary-button"
                            disabled={customerName.trim() === '' || isPhoneValid === false || isSubmitting}
                            onClick={handleBooking}
                        >
                            {isSubmitting ? 'Booking...' : 'Confirm Booking'}
                        </button>
                        
                        <button
                            className="booking-secondary-button"
                            disabled={isSubmitting}
                            onClick={() => setBookingStep(1)}
                        >
                            Back
                        </button>
                    </div>

                    {bookingError && (<p className="booking-error"
                     role="alert">{bookingError}</p>)}

                </section>
            )}

                </> 
            )}

        </main>
    )
}

export default BookingPage;