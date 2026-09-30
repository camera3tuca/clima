import React, { useState } from 'react';
import { Download, Table, Search, ChevronDown, ChevronUp } from 'lucide-react';
import { ProcessedForecastRow, DailySummary } from '../types/weather';
import { useLanguage } from '../i18n/LanguageContext';

interface RawDataTableProps {
  rows: ProcessedForecastRow[];
  daily: DailySummary[];
  tempUnit: 'C' | 'F';
  cityName: string;
}

export const RawDataTable: React.FC<RawDataTableProps> = ({
  rows,
  daily,
  tempUnit,
  cityName,
}) => {
  const { t } = useLanguage();
  const [viewMode, setViewMode] = useState<'3hourly' | 'daily'>('3hourly');
  const [searchTerm, setSearchTerm] = useState('');
  const [sortField, setSortField] = useState<string>('datetime');
  const [sortAsc, setSortAsc] = useState<boolean>(true);

  const convertTemp = (celsius: number) => {
    if (tempUnit === 'F') {
      return Number(((celsius * 9) / 5 + 32).toFixed(1));
    }
    return celsius;
  };

  const unitLabel = `°${tempUnit}`;

  const handleExportCSV = () => {
    let csvContent = '';
    const dateNow = new Date().toISOString().slice(0, 10);
    const filename = `weather_analytics_${cityName.toLowerCase().replace(/\s+/g, '_')}_${dateNow}.csv`;

    if (viewMode === '3hourly') {
      const headers = ['Data/Hora', `Temp (${unitLabel})`, `Máx (${unitLabel})`, `Mín (${unitLabel})`, `Sensação (${unitLabel})`, 'Umidade (%)', 'Vento (m/s)', 'Chuva (mm)', 'Nuvens (%)', 'Condição'];
      const dataRows = rows.map((r) => [
        `"${r.datetime}"`,
        convertTemp(r.temp),
        convertTemp(r.temp_max),
        convertTemp(r.temp_min),
        convertTemp(r.feels_like),
        r.humidity,
        r.wind_speed,
        r.rain,
        r.clouds,
        `"${r.description}"`,
      ]);
      csvContent = [headers.join(','), ...dataRows.map((r) => r.join(','))].join('\n');
    } else {
      const headers = ['Data', 'Dia', `Temp Média (${unitLabel})`, `Temp Máx (${unitLabel})`, `Temp Mín (${unitLabel})`, 'Chuva Total (mm)', 'Umidade Média (%)', 'Vento Médio (m/s)', 'Condição'];
      const dataRows = daily.map((d) => [
        `"${d.date}"`,
        `"${d.dayOfWeek}"`,
        convertTemp(d.temp_avg),
        convertTemp(d.temp_max),
        convertTemp(d.temp_min),
        d.rain_total,
        d.humidity_avg,
        d.wind_speed_avg,
        `"${d.dominantDescription}"`,
      ]);
      csvContent = [headers.join(','), ...dataRows.map((r) => r.join(','))].join('\n');
    }

    // Add UTF-8 BOM for Excel compatibility
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredRows = rows.filter((r) => {
    if (!searchTerm) return true;
    const term = searchTerm.toLowerCase();
    return (
      r.datetime.toLowerCase().includes(term) ||
      r.description.toLowerCase().includes(term)
    );
  });

  return (
    <section className="rounded-2xl bg-slate-800/80 border border-slate-700/60 p-5 lg:p-6 shadow-xl space-y-4" id="raw-data-section">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
            <Table className="w-5 h-5 text-sky-400" />
            {t.table.title}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            {t.table.subtitle}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* View toggle */}
          <div className="flex items-center bg-slate-900/80 p-1 rounded-xl border border-slate-700/60 text-xs">
            <button
              onClick={() => setViewMode('3hourly')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                viewMode === '3hourly'
                  ? 'bg-sky-500 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              3h ({rows.length})
            </button>
            <button
              onClick={() => setViewMode('daily')}
              className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                viewMode === 'daily'
                  ? 'bg-sky-500 text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {t.charts.weeklyOverview} ({daily.length})
            </button>
          </div>

          {/* CSV Download Button */}
          <button
            id="download-csv-btn"
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-semibold shadow-sm transition-colors active:scale-95 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>{t.table.exportCsv}</span>
          </button>
        </div>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto rounded-xl border border-slate-700/60 bg-slate-900/50">
        {viewMode === '3hourly' ? (
          <table className="w-full text-left text-xs text-slate-200">
            <thead className="bg-slate-800/90 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-700/60 sticky top-0">
              <tr>
                <th className="py-3 px-4">{t.table.colTime}</th>
                <th className="py-3 px-3">{t.table.colTemp} ({unitLabel})</th>
                <th className="py-3 px-3">{t.table.colFeelsLike}</th>
                <th className="py-3 px-3">{t.weather.maxTemp} / {t.weather.minTemp}</th>
                <th className="py-3 px-3">{t.table.colHumidity}</th>
                <th className="py-3 px-3">{t.table.colWind}</th>
                <th className="py-3 px-3">{t.table.colRain}</th>
                <th className="py-3 px-3">{t.weather.clouds}</th>
                <th className="py-3 px-4">{t.table.colCondition}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filteredRows.slice(0, 24).map((row, idx) => (
                <tr key={`${row.datetime}-${idx}`} className="hover:bg-slate-800/60 transition-colors">
                  <td className="py-2.5 px-4 font-medium text-slate-300 whitespace-nowrap">
                    {row.datetime}
                  </td>
                  <td className="py-2.5 px-3 font-bold text-rose-400 whitespace-nowrap">
                    {convertTemp(row.temp)}{unitLabel}
                  </td>
                  <td className="py-2.5 px-3 text-slate-400 whitespace-nowrap">
                    {convertTemp(row.feels_like)}{unitLabel}
                  </td>
                  <td className="py-2.5 px-3 text-slate-300 whitespace-nowrap">
                    <span className="text-rose-300">{convertTemp(row.temp_max)}°</span> /{' '}
                    <span className="text-blue-300">{convertTemp(row.temp_min)}°</span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-300 whitespace-nowrap">
                    {row.humidity}%
                  </td>
                  <td className="py-2.5 px-3 text-slate-300 whitespace-nowrap">
                    {row.wind_speed} m/s
                  </td>
                  <td className="py-2.5 px-3 whitespace-nowrap">
                    {row.rain > 0 ? (
                      <span className="font-semibold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded">
                        {row.rain} mm
                      </span>
                    ) : (
                      <span className="text-slate-500">0 mm</span>
                    )}
                  </td>
                  <td className="py-2.5 px-3 text-slate-300 whitespace-nowrap">
                    {row.clouds}%
                  </td>
                  <td className="py-2.5 px-4 text-slate-300 capitalize flex items-center gap-1.5 whitespace-nowrap">
                    <img
                      src={`https://openweathermap.org/img/wn/${row.icon}.png`}
                      alt={row.description}
                      className="w-6 h-6 object-contain"
                    />
                    <span>{row.description}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <table className="w-full text-left text-xs text-slate-200">
            <thead className="bg-slate-800/90 text-slate-400 uppercase tracking-wider font-semibold border-b border-slate-700/60 sticky top-0">
              <tr>
                <th className="py-3 px-4">Data</th>
                <th className="py-3 px-3">Dia</th>
                <th className="py-3 px-3">Temp Média ({unitLabel})</th>
                <th className="py-3 px-3">Máx / Mín</th>
                <th className="py-3 px-3">Chuva Total</th>
                <th className="py-3 px-3">Umidade Média</th>
                <th className="py-3 px-3">Vento Médio</th>
                <th className="py-3 px-4">Condição Predominante</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {daily.map((day) => (
                <tr key={day.date} className="hover:bg-slate-800/60 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-200 whitespace-nowrap">
                    {day.date}
                  </td>
                  <td className="py-3 px-3 font-semibold text-sky-400 whitespace-nowrap">
                    {day.dayOfWeek}
                  </td>
                  <td className="py-3 px-3 font-bold text-rose-400 whitespace-nowrap">
                    {convertTemp(day.temp_avg)}{unitLabel}
                  </td>
                  <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                    <span className="text-rose-300">{convertTemp(day.temp_max)}°</span> /{' '}
                    <span className="text-blue-300">{convertTemp(day.temp_min)}°</span>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    {day.rain_total > 0 ? (
                      <span className="font-semibold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded">
                        {day.rain_total} mm
                      </span>
                    ) : (
                      <span className="text-slate-500">0 mm</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                    {day.humidity_avg}%
                  </td>
                  <td className="py-3 px-3 text-slate-300 whitespace-nowrap">
                    {day.wind_speed_avg} m/s
                  </td>
                  <td className="py-3 px-4 text-slate-300 capitalize flex items-center gap-2 whitespace-nowrap">
                    <img
                      src={`https://openweathermap.org/img/wn/${day.dominantIcon}.png`}
                      alt={day.dominantDescription}
                      className="w-6 h-6 object-contain"
                    />
                    <span>{day.dominantDescription}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
};
