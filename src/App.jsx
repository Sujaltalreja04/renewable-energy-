import React, { useEffect, useRef, useState } from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import './App.css';

const MAX_HISTORY = 36;
const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

export default function App() {
    const [isRunning, setIsRunning] = useState(true);
    const [tick, setTick] = useState(0);
    const [solarOutput, setSolarOutput] = useState(0);
    const [windOutput, setWindOutput] = useState(0);
    const [gridDemand, setGridDemand] = useState(0);
    const [batteryLevel, setBatteryLevel] = useState(72);
    const [chartData, setChartData] = useState([]);
    const [alerts, setAlerts] = useState([
        { id: 'welcome', type: 'info', msg: 'Live dashboard active: monitoring solar, wind, storage, and grid balance.' }
    ]);
    const batteryRef = useRef(72);
    const tickRef = useRef(0);
    const totalGeneratedRef = useRef(0);
    const totalConsumedRef = useRef(0);

    useEffect(() => {
        if (!isRunning) return;

        const timer = setInterval(() => {
            tickRef.current += 1;
            const currentTick = tickRef.current;
            const hour = currentTick % 24;

            const daylightCurve = Math.max(0, Math.sin(((hour - 6) / 12) * Math.PI));
            const cloudCover = 0.78 + Math.sin(currentTick / 4) * 0.08 + (Math.random() - 0.5) * 0.08;
            const windPulse = 220 + 80 * Math.sin(currentTick / 3) + 50 * Math.cos(currentTick / 7);

            const solar = Math.round(700 * daylightCurve * clamp(cloudCover, 0.5, 1.05));
            const wind = Math.round(clamp(windPulse + Math.random() * 70, 110, 420));
            const demand = Math.round(
                390 +
                95 * Math.sin(((hour - 9) / 12) * Math.PI) +
                (hour >= 17 || hour <= 6 ? 140 : 0) +
                Math.random() * 70
            );

            const generation = solar + wind;
            const netBalance = generation - demand;
            const currentBattery = batteryRef.current;

            let nextBattery = currentBattery;
            if (netBalance >= 0) {
                nextBattery = clamp(currentBattery + netBalance / 12, 0, 100);
            } else {
                nextBattery = clamp(currentBattery + netBalance / 15, 0, 100);
            }

            batteryRef.current = nextBattery;
            totalGeneratedRef.current += generation;
            totalConsumedRef.current += demand;

            setTick(currentTick);
            setSolarOutput(solar);
            setWindOutput(wind);
            setGridDemand(demand);
            setBatteryLevel(Math.round(nextBattery));

            setChartData(prev => [
                ...prev.slice(-(MAX_HISTORY - 1)),
                {
                    time: currentTick,
                    label: `${hour}:00`,
                    solar,
                    wind,
                    demand,
                    battery: Math.round(nextBattery),
                    balance: netBalance
                }
            ]);

            if (netBalance < -220 && currentTick % 4 === 0) {
                setAlerts(prev => [
                    { id: Date.now(), type: 'critical', msg: 'Grid deficit detected: battery support is now active.' },
                    ...prev.slice(0, 3)
                ]);
            } else if (nextBattery < 28 && currentTick % 6 === 0) {
                setAlerts(prev => [
                    { id: Date.now(), type: 'warning', msg: 'Battery reserve is low. Demand response recommended.' },
                    ...prev.slice(0, 3)
                ]);
            } else if (solar > 520 && currentTick % 5 === 0) {
                setAlerts(prev => [
                    { id: Date.now(), type: 'success', msg: 'Peak solar window reached. Excess energy is being stored.' },
                    ...prev.slice(0, 3)
                ]);
            }

        }, 1000);

        return () => clearInterval(timer);
    }, [isRunning]);

    const totalGenerated = totalGeneratedRef.current;
    const totalConsumed = totalConsumedRef.current;
    const efficiency = gridDemand > 0 ? Math.min(100, ((solarOutput + windOutput) / gridDemand) * 100).toFixed(1) : '0.0';
    const netBalance = solarOutput + windOutput - gridDemand;
    const batteryTrend = chartData.length > 0 ? chartData[chartData.length - 1].battery : batteryLevel;

    const pieData = [
        { name: 'Solar', value: solarOutput },
        { name: 'Wind', value: windOutput },
        { name: 'Grid Gap', value: Math.max(0, gridDemand - solarOutput - windOutput) }
    ];
    const COLORS = ['#f59e0b', '#38bdf8', '#ef4444'];
    const recentBars = chartData.slice(-8);
    const platformFlow = [
        { icon: '🧠', label: 'Collect data' },
        { icon: '🗄️', label: 'Centralize it' },
        { icon: '📈', label: 'Analyze trends' },
        { icon: '🔔', label: 'Trigger alerts' },
        { icon: '🚀', label: 'Improve operations' }
    ];

    const capabilities = [
        {
            badge: '01',
            title: 'Smart Monitoring Dashboard',
            icon: '📊',
            accent: 'cap-blue',
            summary: 'A single live view across generation, storage, and grid assets.',
            stat: 'Overview',
            statLabel: 'At a glance',
            bullets: ['Asset health', 'Trend charts']
        },
        {
            badge: '02',
            title: 'Battery Analytics',
            icon: '🔋',
            accent: 'cap-green',
            summary: 'Tracks charge, health, and performance in real time.',
            stat: `${batteryLevel}%`,
            statLabel: 'State of charge',
            bullets: ['Cycle tracking', 'Temperature checks']
        },
        {
            badge: '03',
            title: 'Automated Alerts',
            icon: '🔔',
            accent: 'cap-purple',
            summary: 'Surfaces risks early with clear operational alerts.',
            stat: alerts.length,
            statLabel: 'Active alerts',
            bullets: ['Fault detection', 'Escalation support']
        },
        {
            badge: '04',
            title: 'Forecasting & Demand Prediction',
            icon: '📉',
            accent: 'cap-blue',
            summary: 'Anticipates supply and demand for better planning.',
            stat: `${Math.max(0, solarOutput + windOutput - gridDemand)}W`,
            statLabel: 'Energy balance',
            bullets: ['Solar forecast', 'Load planning']
        },
        {
            badge: '05',
            title: 'Maintenance Insights',
            icon: '🛠️',
            accent: 'cap-orange',
            summary: 'Flags service needs before they affect uptime.',
            stat: batteryLevel > 70 ? 'Stable' : 'Review',
            statLabel: 'Maintenance status',
            bullets: ['Early warnings', 'Service planning']
        },
        {
            badge: '06',
            title: 'Energy Optimization',
            icon: '🌿',
            accent: 'cap-green',
            summary: 'Improves dispatch, storage, and load efficiency.',
            stat: `${efficiency}%`,
            statLabel: 'Efficiency score',
            bullets: ['Storage dispatch', 'Cost savings']
        }
    ];

    const keyOutcomes = [
        { icon: '⏱️', text: 'Real-time visibility across all assets' },
        { icon: '🛡️', text: 'Reduced downtime and failures' },
        { icon: '⚙️', text: 'Improved operational efficiency' },
        { icon: '📊', text: 'Better energy planning and decisions' },
        { icon: '₹', text: 'Lower costs and higher return on assets' },
        { icon: '🌱', text: 'Sustainable and reliable infrastructure' }
    ];

    return (
        <div className="dashboard">
            <section className="hero-panel">
                <div className="hero-copy">
                    <h2>Proposed <span>AI Solution</span></h2>
                    <p>
                        This platform gives a client one clear view of renewable energy assets, live performance,
                        early warnings, and next-step recommendations.
                    </p>
                    <p>
                        It turns data into a simple workflow: collect, analyze, alert, and optimize.
                    </p>
                </div>

                <div className="hero-flow card">
                    <h3>AI Energy Intelligence Platform</h3>
                    <div className="flow-track">
                        {platformFlow.map((step, index) => (
                            <div className="flow-step" key={step.label}>
                                <div className="flow-icon">{step.icon}</div>
                                <div className="flow-label">{step.label}</div>
                                {index < platformFlow.length - 1 && <div className="flow-arrow">→</div>}
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            <section className="section-title">
                <h3>Core Capabilities</h3>
                <p>Each module is shaped for quick scanning, client conversations, and clear value.</p>
            </section>

            <section className="capabilities-grid">
                {capabilities.map(capability => (
                    <article className={`capability-card ${capability.accent}`} key={capability.title}>
                        <div className="capability-badge">{capability.badge}</div>
                        <div className="capability-header">
                            <div className="capability-icon">{capability.icon}</div>
                            <div>
                                <h4>{capability.title}</h4>
                                <p>{capability.summary}</p>
                            </div>
                        </div>

                        <div className="capability-visual">
                            <div className="capability-stat">{capability.stat}</div>
                            <div className="capability-stat-label">{capability.statLabel}</div>
                        </div>

                        <ul className="capability-bullets">
                            {capability.bullets.map(item => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </article>
                ))}
            </section>

            <div className="header">
                <h1>Energy Intelligence Dashboard</h1>
            </div>

            <div className="controls">
                <button onClick={() => setIsRunning(!isRunning)} className="btn btn-primary">
                    {isRunning ? '⏸ Pause' : '▶ Resume'}
                </button>
                <button onClick={() => {
                    tickRef.current = 0;
                    batteryRef.current = 72;
                    totalGeneratedRef.current = 0;
                    totalConsumedRef.current = 0;
                    setTick(0);
                    setSolarOutput(0);
                    setWindOutput(0);
                    setGridDemand(0);
                    setBatteryLevel(72);
                    setChartData([]);
                    setAlerts([{ id: 'reset', type: 'info', msg: 'Dashboard reset. Waiting for the next update.' }]);
                }} className="btn btn-secondary">
                    🔄 Reset
                </button>
                <div className="timer">Live tick: {tick}</div>
            </div>

            <div className="grid grid-cols-4">
                <div className="card solar-card">
                    <div className="icon">☀️</div>
                    <div className="label">Solar Output</div>
                    <div className="value">{solarOutput}W</div>
                    <div className="bar"><div style={{ width: `${(solarOutput / 500) * 100}%` }}></div></div>
                </div>
                <div className="card wind-card">
                    <div className="icon">💨</div>
                    <div className="label">Wind Output</div>
                    <div className="value">{windOutput}W</div>
                    <div className="bar"><div style={{ width: `${(windOutput / 500) * 100}%` }}></div></div>
                </div>
                <div className="card demand-card">
                    <div className="icon">⚡</div>
                    <div className="label">Grid Demand</div>
                    <div className="value">{gridDemand}W</div>
                    <div className="bar"><div style={{ width: `${(gridDemand / 600) * 100}%` }}></div></div>
                </div>
                <div className="card battery-card">
                    <div className="icon">🔋</div>
                    <div className="label">Battery Level</div>
                    <div className="value">{batteryLevel}%</div>
                    <div className="bar"><div style={{ width: `${batteryLevel}%`, backgroundColor: batteryLevel > 50 ? '#10b981' : batteryLevel > 20 ? '#f59e0b' : '#ef4444' }}></div></div>
                </div>
            </div>

            <div className="grid grid-cols-3">
                <div className="card metric-card">
                    <h3>⚙️ System Efficiency</h3>
                    <div className="big-stat">{efficiency}%</div>
                    <p>Generation vs Demand</p>
                </div>
                <div className="card metric-card">
                    <h3>📊 Total Generated</h3>
                    <div className="big-stat">{totalGenerated}W</div>
                    <p>Cumulative output</p>
                </div>
                <div className="card metric-card">
                    <h3>💡 Total Consumed</h3>
                    <div className="big-stat">{totalConsumed}W</div>
                    <p>Cumulative demand</p>
                </div>
            </div>

            <div className="card status-card">
                <div>
                    <h3>🔎 Live System Snapshot</h3>
                    <p>
                        {netBalance >= 0
                            ? `Surplus mode: ${netBalance}W extra generation is charging storage.`
                            : `Deficit mode: ${Math.abs(netBalance)}W is being covered by storage and grid support.`}
                    </p>
                </div>
                <div className="status-pill">
                    {batteryTrend > 75 ? 'Storage healthy' : batteryTrend > 35 ? 'Storage stable' : 'Storage stressed'}
                </div>
            </div>

            <div className="grid grid-cols-2 chart-grid">
                <div className="card chart-card">
                    <h3>📈 Energy Generation & Demand</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={chartData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                            <XAxis dataKey="time" stroke="#999" />
                            <YAxis stroke="#999" />
                            <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #444' }} />
                            <Legend />
                            <Line type="monotone" dataKey="solar" stroke="#fbbf24" strokeWidth={2} dot={false} />
                            <Line type="monotone" dataKey="wind" stroke="#3b82f6" strokeWidth={2} dot={false} />
                            <Line type="monotone" dataKey="demand" stroke="#ef4444" strokeWidth={2} dot={false} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="card chart-card">
                    <h3>📦 Recent Power Cycles</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={recentBars}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#444" />
                            <XAxis dataKey="label" stroke="#999" />
                            <YAxis stroke="#999" />
                            <Tooltip contentStyle={{ backgroundColor: '#1a1a1a', border: '1px solid #444' }} />
                            <Legend />
                            <Bar dataKey="solar" fill="#f59e0b" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="wind" fill="#38bdf8" radius={[6, 6, 0, 0]} />
                            <Bar dataKey="demand" fill="#ef4444" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                <div className="card chart-card">
                    <h3>🎯 Current Energy Mix</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <PieChart>
                            <Pie data={pieData} cx="50%" cy="50%" labelLine={false} label={({ name, value }) => `${name}: ${value}W`} outerRadius={80} fill="#8884d8" dataKey="value">
                                {COLORS.map((color, index) => <Cell key={`cell-${index}`} fill={color} />)}
                            </Pie>
                            <Tooltip />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="card alerts-card">
                <h3>🚨 System Alerts & Events</h3>
                <div className="alerts-list">
                    {alerts.length === 0 ? (
                        <p className="no-alerts">✨ System operating normally</p>
                    ) : (
                        alerts.map(alert => (
                            <div key={alert.id} className={`alert alert-${alert.type}`}>
                                {alert.msg}
                            </div>
                        ))
                    )}
                </div>
            </div>

            <section className="outcomes-panel card">
                <h3>Outcomes</h3>
                <div className="outcomes-grid">
                    {keyOutcomes.map(outcome => (
                        <div className="outcome-item" key={outcome.text}>
                            <div className="outcome-icon">{outcome.icon}</div>
                            <div className="outcome-text">{outcome.text}</div>
                        </div>
                    ))}
                </div>
            </section>

            <div className="footer">
                <p>🤖 AI-Powered Renewable Energy Infrastructure Monitoring | Real-time Analytics & Predictive Maintenance</p>
            </div>
        </div>
    );
}
