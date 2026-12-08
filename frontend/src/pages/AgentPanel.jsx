import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AgentPanel() {
  const { role } = useAuth();

  if (role !== 'agent') {
    return <Navigate to="/my-parcels" replace />;
  }

  return (
    <div className="page-container">
      <div className="card">
        <h1>Agent Panel</h1>
        <p className="subtitle">Delivery Agent Operations &amp; Status Management</p>
        <div className="placeholder-box">
          <h2>Parcel Status Updates</h2>
          <p>
            Placeholder for delivery agent parcel status transitions
            (<code>booked → in-transit → out-for-delivery → delivered</code>) and hub
            operational toggles.
          </p>
        </div>
      </div>
    </div>
  );
}
