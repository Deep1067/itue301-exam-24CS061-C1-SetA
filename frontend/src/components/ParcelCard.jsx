const STATUS_COLORS = {
  booked: '#2563eb',
  'in-transit': '#ea580c',
  'out-for-delivery': '#9333ea',
  delivered: '#16a34a',
  cancelled: '#6b7280',
};

/**
 * Presentational ParcelCard component.
 * Receives parcel details and an onCancel callback; never calls the API directly.
 */
export default function ParcelCard({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
}) {
  const badgeColor = STATUS_COLORS[status] || '#6b7280';

  return (
    <div className="parcel-card">
      <div className="parcel-card-header">
        <div>
          <span className="parcel-tracking">{trackingId}</span>
          {serviceType === 'express' && <span className="express-tag">EXPRESS</span>}
        </div>
        <span className="status-pill" style={{ backgroundColor: badgeColor }}>
          {status}
        </span>
      </div>

      <div className="parcel-card-body">
        <p>
          <strong>Destination:</strong> {destinationCity}
        </p>
        <p>
          <strong>Weight:</strong> {weightKg} kg
        </p>
        <p>
          <strong>Service Type:</strong> {serviceType}
        </p>
        <p>
          <strong>Charge:</strong> ₹{charge}
        </p>
      </div>

      {status === 'booked' && (
        <div className="parcel-card-actions">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => onCancel(trackingId)}
          >
            Cancel
          </button>
        </div>
      )}
    </div>
  );
}
