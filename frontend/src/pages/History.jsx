import React, { useState, useEffect } from 'react';
import { fetchSensorHistory } from '../services/api';
import HistoryChart from '../charts/HistoryChart';
import {
  History as HistoryIcon,
  Download,
  Calendar,
  Filter,
  Thermometer,
  Droplets,
  Eye,
  AlertTriangle,
  FileSpreadsheet,
  FileText
} from 'lucide-react';

const History = () => {
  const [range, setRange] = useState('today');
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = async (selectedRange) => {
    setLoading(true);
    try {
      const res = await fetchSensorHistory(selectedRange, 150);
      if (res?.data) {
        setHistoryData(res.data);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHistory(range);
  }, [range]);

  // Export to CSV
  const exportCSV = () => {
    if (historyData.length === 0) return;
    const headers = ['Timestamp', 'Temperature_C', 'Humidity_Pct', 'Red', 'Green', 'Blue', 'MushroomHealth', 'Sprayer', 'Fan', 'Motor', 'SprayerReason'];
    const rows = historyData.map(d => [
      new Date(d.timestamp).toISOString(),
      d.temperature,
      d.humidity,
      d.red,
      d.green,
      d.blue,
      d.mushroomHealth,
      d.sprayerStatus,
      d.fanStatus,
      d.motorStatus,
      `"${d.sprayerReason || ''}"`
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `MushroomGuard_History_${range}_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export to JSON
  const exportJSON = () => {
    if (historyData.length === 0) return;
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(historyData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `MushroomGuard_History_${range}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="page-wrapper animate-fade-in">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <HistoryIcon className="text-emerald" size={28} />
            <h1 className="text-2xl md:text-3xl font-extrabold">Historical Monitoring</h1>
          </div>
          <p className="text-muted text-sm mt-1">
            Analyze historical temperature, humidity, actuation run-times, and health events.
          </p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <button className="btn btn-secondary btn-sm" onClick={exportCSV} disabled={historyData.length === 0}>
            <FileSpreadsheet size={15} className="text-emerald" />
            <span>Export CSV</span>
          </button>
          <button className="btn btn-secondary btn-sm" onClick={exportJSON} disabled={historyData.length === 0}>
            <FileText size={15} className="text-cyan" />
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      {/* Filter Tabs required by Section 11 */}
      <div className="glass-card mb-6 p-2 flex flex-wrap gap-2">
        {[
          { id: '1h', label: 'Last 1 Hour' },
          { id: 'today', label: 'Today' },
          { id: '7d', label: 'Last 7 Days' },
          { id: '30d', label: 'Last 30 Days' }
        ].map((tab) => (
          <button
            key={tab.id}
            className={`btn btn-sm ${range === tab.id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setRange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Historical Graph */}
      <div className="glass-card mb-6 p-4">
        <div className="glass-card-header">
          <span className="glass-card-title">
            <Calendar size={16} className="text-emerald" />
            <span>Telemetry Trends ({range.toUpperCase()})</span>
          </span>
          <span className="text-xs text-dim font-mono">
            {historyData.length} records retrieved
          </span>
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center text-muted">
            Loading historical data...
          </div>
        ) : historyData.length === 0 ? (
          <div className="h-64 flex items-center justify-center text-muted">
            No historical records for this interval. Telemetry records persist as hardware streams data.
          </div>
        ) : (
          <HistoryChart data={historyData} height={320} />
        )}
      </div>

      {/* Historical Data Log Table */}
      <div className="glass-card">
        <div className="glass-card-header">
          <span className="glass-card-title">
            <HistoryIcon size={16} className="text-emerald" />
            <span>Historical Telemetry & Actuation Log</span>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-subtle text-xs text-muted uppercase font-semibold">
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Temperature</th>
                <th className="py-3 px-4">Humidity</th>
                <th className="py-3 px-4">Cap Color RGB</th>
                <th className="py-3 px-4">Health Indication</th>
                <th className="py-3 px-4">Sprayer Actuation</th>
                <th className="py-3 px-4">Fan Actuation</th>
                <th className="py-3 px-4">Collection Motor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle font-mono text-xs">
              {historyData.slice(0, 50).map((row, idx) => (
                <tr key={idx} className="hover:bg-white/5 transition-colors">
                  <td className="py-2.5 px-4 text-white">
                    {new Date(row.timestamp).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-4 text-amber-400 font-bold">{row.temperature}°C</td>
                  <td className="py-2.5 px-4 text-emerald font-bold">{row.humidity}%</td>
                  <td className="py-2.5 px-4">
                    <span className="inline-flex items-center gap-1.5">
                      <span
                        className="w-3 h-3 rounded-full inline-block border border-white/20"
                        style={{ backgroundColor: `rgb(${row.red}, ${row.green}, ${row.blue})` }}
                      />
                      <span>{row.red},{row.green},{row.blue}</span>
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <span className={`badge btn-sm ${
                      row.mushroomHealth === 'HEALTHY' ? 'badge-healthy' :
                      row.mushroomHealth === 'WARNING' ? 'badge-warning' : 'badge-critical'
                    }`}>
                      {row.mushroomHealth}
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <span className={`badge btn-sm ${row.sprayerStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
                      {row.sprayerStatus}
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <span className={`badge btn-sm ${row.fanStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
                      {row.fanStatus}
                    </span>
                  </td>
                  <td className="py-2.5 px-4">
                    <span className={`badge btn-sm ${row.motorStatus === 'ON' ? 'badge-critical' : 'badge-off'}`}>
                      {row.motorStatus}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default History;
