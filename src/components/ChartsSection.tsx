import React, { useState } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  AreaChart,
  BarChart,
  Line,
  Bar,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
} from 'recharts';
import { 
  Thermometer, 
  CloudRain, 
  BarChart2, 
  Calendar, 
  TrendingUp, 
  TrendingDown, 
  Droplet
} from 'lucide-react';
import { ProcessedForecastRow, DailySummary } from '../types/weather';
import { useLanguage } from '../i18n/LanguageContext';

interface ChartsSectionProps {
  rows: ProcessedForecastRow[];
  daily: DailySummary[];
  tempUnit: 'C' | 'F';
}

type ChartTab = 'temperatura' | 'precipitacao' | 'comparativo' | 'semanal';

export const ChartsSection: React.FC<ChartsSectionProps> = ({
  rows,
  daily,
  tempUnit,
}) => {
  const { t, currentLanguageInfo } = useLanguage();
  const [activeTab, setActiveTab] = useState<ChartTab>('temperatura');
  const [daysFilter, setDaysFilter] = useState<number>(5);

  const convertTemp = (celsius: number) => {
    if (tempUnit === 'F') {
      return Number(((celsius * 9) / 5 + 32).toFixed(1));
    }
    return celsius;
  };

  const unitLabel = `°${tempUnit}`;

  // Filter rows based on days slider
  const filteredRows = React.useMemo(() => {
    if (!rows.length) return [];
    const maxEntries = daysFilter * 8; // 8 intervals of 3 hours per day
    return rows.slice(0, maxEntries).map((r) => ({
      ...r,
      tempConverted: convertTemp(r.temp),
      tempMaxConverted: convertTemp(r.temp_max),
      tempMinConverted: convertTemp(r.temp_min),
      feelsLikeConverted: convertTemp(r.feels_like),
    }));
  }, [rows, daysFilter, tempUnit]);

  const filteredDaily = React.useMemo(() => {
    return daily.slice(0, daysFilter).map((d) => ({
      ...d,
      tempAvgConverted: convertTemp(d.temp_avg),
      tempMaxConverted: convertTemp(d.temp_max),
      tempMinConverted: convertTemp(d.temp_min),
    }));
  }, [daily, daysFilter, tempUnit]);

  // Statistics
  const tempValues = filteredRows.map((r) => r.tempConverted);
  const maxTemp = tempValues.length ? Math.max(...filteredRows.map((r) => r.tempMaxConverted)) : 0;
  const minTemp = tempValues.length ? Math.min(...filteredRows.map((r) => r.tempMinConverted)) : 0;
  const avgTemp = tempValues.length ? (tempValues.reduce((a, b) => a + b, 0) / tempValues.length).toFixed(1) : '0';
  const tempVariation = (maxTemp - minTemp).toFixed(1);

  const rainValues = filteredRows.map((r) => r.rain);
  const maxRain = rainValues.length ? Math.max(...rainValues).toFixed(1) : '0';
  const totalRain = rainValues.length ? rainValues.reduce((a, b) => a + b, 0).toFixed(1) : '0';
  const rainyDaysCount = filteredDaily.filter((d) => d.rain_total > 0).length;

  return (
    <section className="space-y-4" id="analytics-charts-section">
      {/* Header and Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-800/80 border border-slate-700/60 p-4 rounded-2xl">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-900/80 rounded-xl border border-slate-700/60">
          <button
            id="tab-temperatura"
            onClick={() => setActiveTab('temperatura')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'temperatura'
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Thermometer className="w-3.5 h-3.5" />
            <span>{t.charts.temperatureTab}</span>
          </button>

          <button
            id="tab-precipitacao"
            onClick={() => setActiveTab('precipitacao')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'precipitacao'
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            <span>{t.charts.precipitationTab}</span>
          </button>

          <button
            id="tab-comparativo"
            onClick={() => setActiveTab('comparativo')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'comparativo'
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <BarChart2 className="w-3.5 h-3.5" />
            <span>{t.charts.comparativeTab}</span>
          </button>

          <button
            id="tab-semanal"
            onClick={() => setActiveTab('semanal')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'semanal'
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm'
                : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>{t.charts.weeklyTab}</span>
          </button>
        </div>

        {/* Days Slider Control */}
        <div className="flex items-center gap-3 bg-slate-900/60 px-3.5 py-1.5 rounded-xl border border-slate-700/60 text-xs">
          <span className="text-slate-400 whitespace-nowrap">{t.charts.period}:</span>
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((d) => (
              <button
                key={d}
                onClick={() => setDaysFilter(d)}
                className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
                  daysFilter === d
                    ? 'bg-sky-500 text-white'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                }`}
              >
                {d}d
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="rounded-2xl bg-slate-800/80 border border-slate-700/60 p-5 lg:p-6 shadow-xl space-y-6">
        {/* Tab 1: Temperatura */}
        {activeTab === 'temperatura' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-rose-400" />
                  Evolução de Temperatura ({daysFilter} {daysFilter === 1 ? 'dia' : 'dias'})
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Previsão temporal de temperatura com intervalo de confiança (mínima e máxima)
                </p>
              </div>
            </div>

            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={filteredRows} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                  <defs>
                    <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis
                    dataKey="timeStr"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(val, idx) => {
                      const item = filteredRows[idx];
                      if (item && item.timeStr === '00:00' || idx === 0) {
                        return `${item.displayDate || item.dateStr.slice(5)} ${val}`;
                      }
                      return val;
                    }}
                  />
                  <YAxis
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    domain={['auto', 'auto']}
                    unit={unitLabel}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderColor: '#475569',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                    formatter={(val: any, name: string) => {
                      if (name === 'tempConverted') return [`${val}${unitLabel}`, 'Temperatura'];
                      if (name === 'feelsLikeConverted') return [`${val}${unitLabel}`, 'Sensação'];
                      if (name === 'tempMaxConverted') return [`${val}${unitLabel}`, 'Máxima'];
                      if (name === 'tempMinConverted') return [`${val}${unitLabel}`, 'Mínima'];
                      return [val, name];
                    }}
                    labelFormatter={(label, items) => {
                      const item = items && items[0]?.payload;
                      return item ? `${item.dateStr} às ${item.timeStr} • ${item.description}` : label;
                    }}
                  />
                  <Legend verticalAlign="top" height={36} />
                  <Area
                    type="monotone"
                    dataKey="tempConverted"
                    name="Temperatura"
                    stroke="#f43f5e"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#tempGradient)"
                  />
                  <Line
                    type="monotone"
                    dataKey="feelsLikeConverted"
                    name="Sensação"
                    stroke="#fb923c"
                    strokeWidth={1.5}
                    strokeDasharray="4 4"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Metrics cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-2 border-t border-slate-700/50">
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/50">
                <span className="text-xs text-slate-400">Temp Máxima</span>
                <div className="text-lg font-bold text-rose-400 mt-1">{maxTemp}{unitLabel}</div>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/50">
                <span className="text-xs text-slate-400">Temp Mínima</span>
                <div className="text-lg font-bold text-blue-400 mt-1">{minTemp}{unitLabel}</div>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/50">
                <span className="text-xs text-slate-400">Temp Média</span>
                <div className="text-lg font-bold text-amber-300 mt-1">{avgTemp}{unitLabel}</div>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/50">
                <span className="text-xs text-slate-400">Variação Térmica</span>
                <div className="text-lg font-bold text-purple-400 mt-1">{tempVariation}{unitLabel}</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Precipitação */}
        {activeTab === 'precipitacao' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <CloudRain className="w-5 h-5 text-sky-400" />
                  Previsão de Chuva ({daysFilter} {daysFilter === 1 ? 'dia' : 'dias'})
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Volume de chuva previsto acumulado em intervalos de 3 horas (mm)
                </p>
              </div>
            </div>

            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={filteredRows} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis
                    dataKey="timeStr"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(val, idx) => {
                      const item = filteredRows[idx];
                      if (item && item.timeStr === '00:00' || idx === 0) {
                        return `${item.dateStr.slice(5)} ${val}`;
                      }
                      return val;
                    }}
                  />
                  <YAxis
                    yAxisId="rain"
                    stroke="#38bdf8"
                    fontSize={11}
                    tickLine={false}
                    unit=" mm"
                  />
                  <YAxis
                    yAxisId="pop"
                    orientation="right"
                    stroke="#a78bfa"
                    fontSize={11}
                    tickLine={false}
                    unit="%"
                    domain={[0, 100]}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderColor: '#475569',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                    formatter={(val: any, name: string) => {
                      if (name === 'rain') return [`${val} mm`, 'Chuva (3h)'];
                      if (name === 'pop') return [`${val}%`, 'Probabilidade'];
                      return [val, name];
                    }}
                  />
                  <Legend verticalAlign="top" height={36} />
                  <Bar
                    yAxisId="rain"
                    dataKey="rain"
                    name="Chuva (mm/3h)"
                    fill="#38bdf8"
                    radius={[4, 4, 0, 0]}
                  />
                  <Line
                    yAxisId="pop"
                    type="monotone"
                    dataKey="pop"
                    name="Probabilidade (%)"
                    stroke="#a78bfa"
                    strokeWidth={2}
                    dot={false}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>

            {/* Metrics cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-700/50">
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/50">
                <span className="text-xs text-slate-400">Pico de Chuva (3h)</span>
                <div className="text-lg font-bold text-sky-400 mt-1">{maxRain} mm</div>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/50">
                <span className="text-xs text-slate-400">Volume Total Acumulado</span>
                <div className="text-lg font-bold text-teal-400 mt-1">{totalRain} mm</div>
              </div>
              <div className="bg-slate-900/60 p-3 rounded-xl border border-slate-700/50">
                <span className="text-xs text-slate-400">Dias com Previsão de Chuva</span>
                <div className="text-lg font-bold text-indigo-400 mt-1">
                  {rainyDaysCount} {rainyDaysCount === 1 ? 'dia' : 'dias'}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: Comparativo */}
        {activeTab === 'comparativo' && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <BarChart2 className="w-5 h-5 text-purple-400" />
                  Comparativo: Temperatura vs Chuva
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Relação direta entre flutuações de temperatura e períodos de precipitação
                </p>
              </div>
            </div>

            <div className="h-[340px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={filteredRows} margin={{ top: 10, right: 20, left: -10, bottom: 25 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                  <XAxis
                    dataKey="timeStr"
                    stroke="#94a3b8"
                    fontSize={11}
                    tickLine={false}
                    tickFormatter={(val, idx) => {
                      const item = filteredRows[idx];
                      if (item && item.timeStr === '00:00' || idx === 0) {
                        return `${item.dateStr.slice(5)} ${val}`;
                      }
                      return val;
                    }}
                  />
                  <YAxis
                    yAxisId="left"
                    stroke="#f43f5e"
                    fontSize={11}
                    tickLine={false}
                    unit={unitLabel}
                  />
                  <YAxis
                    yAxisId="right"
                    orientation="right"
                    stroke="#38bdf8"
                    fontSize={11}
                    tickLine={false}
                    unit=" mm"
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#1e293b',
                      borderColor: '#475569',
                      borderRadius: '12px',
                      color: '#f8fafc',
                      fontSize: '12px',
                    }}
                  />
                  <Legend verticalAlign="top" height={36} />
                  <Bar
                    yAxisId="right"
                    dataKey="rain"
                    name="Precipitação (mm)"
                    fill="#38bdf8"
                    opacity={0.6}
                    radius={[3, 3, 0, 0]}
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="tempConverted"
                    name={`Temperatura (${unitLabel})`}
                    stroke="#f43f5e"
                    strokeWidth={2.5}
                    dot={{ r: 3, fill: '#f43f5e' }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Tab 4: Análise Semanal */}
        {activeTab === 'semanal' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-slate-100 flex items-center gap-2">
                  <Calendar className="w-5 h-5 text-emerald-400" />
                  Análise Semanal Consolidada
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  Agregação diária de temperaturas médias, picos e acumulados pluviométricos
                </p>
              </div>
            </div>

            {/* Daily Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
              {filteredDaily.map((day) => (
                <div
                  key={day.date}
                  className="rounded-xl bg-slate-900/80 border border-slate-700/60 p-4 space-y-3 hover:border-slate-600 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-bold text-slate-100">{day.dayOfWeek}</div>
                      <div className="text-xs text-slate-400">{day.displayDate}</div>
                    </div>
                    <img
                      src={`https://openweathermap.org/img/wn/${day.dominantIcon}.png`}
                      alt={day.dominantDescription}
                      className="w-10 h-10 object-contain"
                    />
                  </div>

                  <div className="space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Média:</span>
                      <span className="font-bold text-slate-200">{day.tempAvgConverted}{unitLabel}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Máx / Mín:</span>
                      <span className="font-medium text-slate-200">
                        <span className="text-rose-400">{day.tempMaxConverted}°</span> /{' '}
                        <span className="text-blue-400">{day.tempMinConverted}°</span>
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Chuva:</span>
                      <span className="font-medium text-sky-400">{day.rain_total} mm</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400">Umidade:</span>
                      <span className="font-medium text-slate-300">{day.humidity_avg}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Side-by-Side Weekly Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-2">
              {/* Daily Temp Chart */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/50 space-y-3">
                <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                  <Thermometer className="w-4 h-4 text-rose-400" />
                  Temperatura Diária (Média, Máx, Mín)
                </h4>
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={filteredDaily} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="displayDate" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit={unitLabel} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          borderColor: '#475569',
                          borderRadius: '8px',
                          fontSize: '11px',
                        }}
                      />
                      <Bar dataKey="tempAvgConverted" name="Média" fill="#f43f5e" radius={[4, 4, 0, 0]} opacity={0.7} />
                      <Line dataKey="tempMaxConverted" name="Máxima" stroke="#fb7185" strokeWidth={2} />
                      <Line dataKey="tempMinConverted" name="Mínima" stroke="#60a5fa" strokeWidth={2} />
                    </ComposedChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Daily Rain Chart */}
              <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-700/50 space-y-3">
                <h4 className="text-sm font-semibold text-slate-200 flex items-center gap-1.5">
                  <CloudRain className="w-4 h-4 text-sky-400" />
                  Chuva Acumulada Diária (mm)
                </h4>
                <div className="h-[220px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={filteredDaily} margin={{ top: 10, right: 10, left: -15, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                      <XAxis dataKey="displayDate" stroke="#94a3b8" fontSize={11} tickLine={false} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} unit=" mm" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: '#1e293b',
                          borderColor: '#475569',
                          borderRadius: '8px',
                          fontSize: '11px',
                        }}
                      />
                      <Bar dataKey="rain_total" name="Chuva Total (mm)" fill="#38bdf8" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
