import React from 'react';
import { AlertTriangle, AlertCircle, ShieldAlert, CheckCircle2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTelemetry } from '../context/TelemetryContext';

const AlertBanner = () => {
  const { activeAlerts, handleResolveAlert, isDataOffline } = useTelemetry();

  if (isDataOffline) {
    return (
      <div className="stale-data-banner animate-fade-in" role="alert">
        <AlertCircle size={20} className="text-rose shrink-0" />
        <div className="flex-1">
          <strong className="font-semibold text-rose">DATA OFFLINE:</strong> No incoming hardware packet received from Arduino. Previous sensor values are held in standby.
        </div>
        <Link to="/bluetooth" className="btn btn-sm btn-danger">
          Reconnect HC-05
        </Link>
      </div>
    );
  }

  if (activeAlerts.length === 0) {
    return null;
  }

  const latestAlert = activeAlerts[0];
  const isCritical = latestAlert.severity === 'critical';

  return (
    <div
      className={`alert-banner ${isCritical ? 'alert-banner-critical' : 'alert-banner-warning'} animate-fade-in`}
      role="alert"
    >
      <div className="alert-banner-icon">
        {isCritical ? <ShieldAlert size={20} /> : <AlertTriangle size={20} />}
      </div>

      <div className="alert-banner-body">
        <span className="alert-banner-title">
          {isCritical ? 'CRITICAL FARM ALERT' : 'TELEMETRY WARNING'}
        </span>
        <p className="alert-banner-msg">{latestAlert.message}</p>
      </div>

      <div className="alert-banner-actions">
        <button
          className="btn btn-sm btn-secondary"
          onClick={() => handleResolveAlert(latestAlert._id)}
        >
          Acknowledge
        </button>
        <Link to="/alerts" className="btn btn-sm btn-primary">
          View All ({activeAlerts.length})
        </Link>
      </div>
    </div>
  );
};

export default AlertBanner;
