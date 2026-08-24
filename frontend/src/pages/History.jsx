import React, { useState, useEffect, useMemo } from 'react';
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
  FileText,
  Search,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Cpu,
  Layers
} from 'lucide-react';

const History = () => {
  const [range, setRange] = useState('today');
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [filterActuator, setFilterActuator] = useState('ALL');
  const [filterHealth, setFilterHealth] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  const loadHistory = async (selectedRange) => {
    setLoading(true);
    try {
      const res = await fetchSensorHistory(selectedRange, 250);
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
    setCurrentPage(1);
  }, [range]);

  // Compute Period Analytics KPIs
  const kpis = useMemo(() => {
    if (!historyData || historyData.length === 0) {
      return { avgTemp: '--', maxTemp: '--', minTemp: '--', avgHum: '--', maxHum: '--', minHum: '--', sprayCount: 0, fanCount: 0, diseaseCount: 0 };
    }
    const temps = historyData.map(d => Number(d.temperature)).filter(v => !isNaN(v));
    const hums = historyData.map(d => Number(d.humidity)).filter(v => !isNaN(v));

    const avgTemp = temps.length ? (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1) : '--';
    const maxTemp = temps.length ? Math.max(...temps).toFixed(1) : '--';
    const minTemp = temps.length ? Math.min(...temps).toFixed(1) : '--';

    const avgHum = hums.length ? (hums.reduce((a, b) => a + b, 0) / hums.length).toFixed(1) : '--';
    const maxHum = hums.length ? Math.max(...hums).toFixed(1) : '--';
    const minHum = hums.length ? Math.min(...hums).toFixed(1) : '--';

    const sprayCount = historyData.filter(d => d.sprayerStatus === 'ON').length;
    const fanCount = historyData.filter(d => d.fanStatus === 'ON').length;
    const diseaseCount = historyData.filter(d => d.mushroomHealth === 'DISEASE' || d.mushroomHealth === 'WARNING').length;

    return { avgTemp, maxTemp, minTemp, avgHum, maxHum, minHum, sprayCount, fanCount, diseaseCount };
  }, [historyData]);

  // Filtered dataset
  const filteredData = useMemo(() => {
    return historyData.filter(item => {
      if (filterActuator === 'SPRAY_ON' && item.sprayerStatus !== 'ON') return false;
      if (filterActuator === 'FAN_ON' && item.fanStatus !== 'ON') return false;
      if (filterActuator === 'MOTOR_ON' && item.motorStatus !== 'ON') return false;

      if (filterHealth === 'HEALTHY' && item.mushroomHealth !== 'HEALTHY') return false;
      if (filterHealth === 'WARNING' && item.mushroomHealth !== 'WARNING') return false;
      if (filterHealth === 'DISEASE' && item.mushroomHealth !== 'DISEASE') return false;

      return true;
    });
  }, [historyData, filterActuator, filterHealth]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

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
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald">
              <HistoryIcon size={22} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold font-heading text-white">Historical Telemetry & Analytics</h1>
              <p className="text-muted text-sm mt-0.5">
                Analyze past cultivation trends, actuator cycle durations, and spectral health records.
              </p>
            </div>
          </div>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2.5">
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

      {/* Period Selector Tabs */}
      <div className="glass-card mb-6 p-2.5 flex flex-wrap items-center justify-between gap-2 border-card">
        <div className="flex flex-wrap gap-2">
          {[
            { id: '1h', label: 'Last 1 Hour' },
            { id: 'today', label: 'Today (24h)' },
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

        <span className="text-xs font-mono text-dim px-2">
          {historyData.length} Total Telemetry Records Loaded
        </span>
      </div>

      {/* Period Summary KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 mb-6">
        <div className="glass-card p-3.5 border-card">
          <span className="text-[10px] uppercase font-bold text-dim block">Average Temp</span>
          <div className="text-lg font-mono font-bold text-amber-400 mt-1">{kpis.avgTemp}°C</div>
          <span className="text-[10px] text-dim">Range: {kpis.minTemp}–{kpis.maxTemp}°C</span>
        </div>

        <div className="glass-card p-3.5 border-card">
          <span className="text-[10px] uppercase font-bold text-dim block">Peak Temp</span>
          <div className="text-lg font-mono font-bold text-rose mt-1">{kpis.maxTemp}°C</div>
          <span className="text-[10px] text-dim">Highest recorded</span>
        </div>

        <div className="glass-card p-3.5 border-card">
          <span className="text-[10px] uppercase font-bold text-dim block">Average Humidity</span>
          <div className="text-lg font-mono font-bold text-emerald mt-1">{kpis.avgHum}%</div>
          <span className="text-[10px] text-dim">Range: {kpis.minHum}–{kpis.maxHum}%</span>
        </div>

        <div className="glass-card p-3.5 border-card">
          <span className="text-[10px] uppercase font-bold text-dim block">Lowest Humidity</span>
          <div className="text-lg font-mono font-bold text-cyan mt-1">{kpis.minHum}%</div>
          <span className="text-[10px] text-dim">Trigger threshold</span>
        </div>

        <div className="glass-card p-3.5 border-card">
          <span className="text-[10px] uppercase font-bold text-dim block">Sprayer Events</span>
          <div className="text-lg font-mono font-bold text-emerald mt-1">{kpis.sprayCount}</div>
          <span className="text-[10px] text-dim">Relay 1 actuations</span>
        </div>

        <div className="glass-card p-3.5 border-card">
          <span className="text-[10px] uppercase font-bold text-dim block">Health Alerts</span>
          <div className={`text-lg font-mono font-bold mt-1 ${kpis.diseaseCount > 0 ? 'text-rose' : 'text-emerald'}`}>
            {kpis.diseaseCount}
          </div>
          <span className="text-[10px] text-dim">Color anomalies</span>
        </div>
      </div>

      {/* Historical Graph */}
      <div className="glass-card mb-6 p-5 border-card">
        <div className="glass-card-header flex items-center justify-between mb-3">
          <span className="glass-card-title flex items-center gap-2">
            <Calendar size={18} className="text-emerald" />
            <span className="font-heading font-bold text-white">Continuous Telemetry Trends ({range.toUpperCase()})</span>
          </span>
          <span className="text-xs text-dim font-mono">
            {historyData.length} data points
          </span>
        </div>

        {loading ? (
          <div className="h-64 flex flex-col items-center justify-center text-muted font-sans gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-emerald border-t-transparent animate-spin" />
            <span>Loading historical dataset...</span>
          </div>
        ) : historyData.length === 0 ? (
          <div className="h-64 flex flex-col items-center justify-center text-muted font-sans">
            <Calendar size={32} className="text-dim mb-2" />
            <p>No historical records for this interval. Records populate as hardware transmits data.</p>
          </div>
        ) : (
          <HistoryChart data={historyData} height={320} />
        )}
      </div>

      {/* Historical Data Log Table with Filters & Pagination */}
      <div className="glass-card border-card">
        <div className="glass-card-header flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="glass-card-title flex items-center gap-2">
            <HistoryIcon size={18} className="text-emerald" />
            <span className="font-heading font-bold text-white">Historical Telemetry & Actuation Log</span>
          </div>

          {/* Quick Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 bg-surface-elevated px-2 py-1 rounded-lg border border-subtle">
              <Filter size={13} className="text-dim" />
              <select
                value={filterActuator}
                onChange={(e) => { setFilterActuator(e.target.value); setCurrentPage(1); }}
                className="bg-transparent text-xs text-white outline-none cursor-pointer"
              >
                <option value="ALL" className="bg-slate-900 text-white">All Actuators</option>
                <option value="SPRAY_ON" className="bg-slate-900 text-white">Sprayer ON</option>
                <option value="FAN_ON" className="bg-slate-900 text-white">Fan ON</option>
                <option value="MOTOR_ON" className="bg-slate-900 text-white">Motor ON</option>
              </select>
            </div>

            <div className="flex items-center gap-1 bg-surface-elevated px-2 py-1 rounded-lg border border-subtle">
              <ShieldCheck size={13} className="text-dim" />
              <select
                value={filterHealth}
                onChange={(e) => { setFilterHealth(e.target.value); setCurrentPage(1); }}
                className="bg-transparent text-xs text-white outline-none cursor-pointer"
              >
                <option value="ALL" className="bg-slate-900 text-white">All Health States</option>
                <option value="HEALTHY" className="bg-slate-900 text-white">Healthy Only</option>
                <option value="WARNING" className="bg-slate-900 text-white">Warning Only</option>
                <option value="DISEASE" className="bg-slate-900 text-white">Disease Only</option>
              </select>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm border-collapse">
            <thead>
              <tr className="border-b border-subtle bg-surface-elevated/60 text-xs text-muted uppercase font-semibold">
                <th className="py-3 px-4">Date & Time</th>
                <th className="py-3 px-4">Temperature</th>
                <th className="py-3 px-4">Humidity</th>
                <th className="py-3 px-4">Cap Color RGB</th>
                <th className="py-3 px-4">Health Indication</th>
                <th className="py-3 px-4">Sprayer</th>
                <th className="py-3 px-4">Fan</th>
                <th className="py-3 px-4">Harvest Motor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-subtle font-mono text-xs">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={8} className="text-center py-8 text-muted font-sans">
                    No matching records found for active filters.
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, idx) => (
                  <tr key={idx} className="hover:bg-white/5 transition-colors">
                    <td className="py-2.5 px-4 text-white">
                      {new Date(row.timestamp).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4 text-amber-400 font-bold">{row.temperature}°C</td>
                    <td className="py-2.5 px-4 text-emerald font-bold">{row.humidity}%</td>
                    <td className="py-2.5 px-4">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="w-3.5 h-3.5 rounded-full inline-block border border-white/20 shadow-sm"
                          style={{ backgroundColor: `rgb(${row.red || 180}, ${row.green || 175}, ${row.blue || 170})` }}
                        />
                        <span>{row.red || 180},{row.green || 175},{row.blue || 170}</span>
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-sans">
                      <span className={`badge btn-sm ${
                        row.mushroomHealth === 'HEALTHY' ? 'badge-healthy' :
                        row.mushroomHealth === 'WARNING' ? 'badge-warning' : 'badge-critical'
                      }`}>
                        {row.mushroomHealth}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-sans">
                      <span className={`badge btn-sm ${row.sprayerStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
                        {row.sprayerStatus}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-sans">
                      <span className={`badge btn-sm ${row.fanStatus === 'ON' ? 'badge-on' : 'badge-off'}`}>
                        {row.fanStatus}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-sans">
                      <span className={`badge btn-sm ${row.motorStatus === 'ON' ? 'badge-critical' : 'badge-off'}`}>
                        {row.motorStatus}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="p-4 border-t border-subtle flex items-center justify-between">
            <span className="text-xs text-muted">
              Showing Page {currentPage} of {totalPages} ({filteredData.length} filtered items)
            </span>
            <div className="flex items-center gap-2">
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage === 1}
              >
                <ChevronLeft size={14} />
                <span>Prev</span>
              </button>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
              >
                <span>Next</span>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default History;
