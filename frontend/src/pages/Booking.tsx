import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal'
import BookingForm from '../components/BookingForm'
import { useAuth } from '../context/AuthContext'

export default function BookingPage() {
  const { user } = useAuth()

  return (
    <section className="booking-page">
      <div className="container">
        <Reveal>
          <div className="booking-layout booking-layout-single">
            <p className="booking-intro booking-intro-compact">
              {user ? (
                <>
                  Signed in as <strong>{user.name}</strong>. Choose a service, pick a preferred
                  slot, and our team will confirm by email. You can also book from your{' '}
                  <Link to="/dashboard/bookings">bookings tab</Link>.
                </>
              ) : (
                <>
                  Fill in your booking details below. You only need to create an account when you
                  submit. Already registered? You can sign in at that step.
                </>
              )}
            </p>
            <BookingForm />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
