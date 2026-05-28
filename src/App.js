import React, { useState, useEffect } from 'react';
import './App.css';

const EnergySimulation = () => {
  const [solarOutput, setSolarOutput] = useState(0);
  const [windOutput, setWindOutput] = useState(0);
  const [batteryLevel, setBatteryLevel] = useState(50);
  const [gridDemand, setGridDemand] = useState(0);
  const [efficiency, setEfficiency] = useState(85);
  const [history, setHistory] = useState([]);
  const [isRunning, setIsRunning] = useState(true);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const hour = new Date().getHours();
      const minute = new Date().getMinutes();
      const second = new Date().getSeconds();
      const timeOfDay = hour + minute / 60 + second / 3600;

      // Solar: peaks at noon (12 hours)
      const solarPeak = Math.max(0, Math.sin((timeOfDay - 6) * Math.PI / 12));
      const newSolar = Math.round(solarPeak * 500 + Math.random() * 50);

      // Wind: random variation
      const newWind = Math.round(Math.random() * 300 + 100);

      // Grid demand: peaks during day and evening
      const demandPeak = Math.sin((timeOfDay - 6) * Math.PI / 12);
      const newDemand = Math.round(300 + demandPeak * 400 + Math.random() * 100);

      // Battery logic
      const totalGeneration = newSolar + newWind;
      const surplus = totalGeneration - newDemand;
      let newBattery = batteryLevel + (surplus / 1000) * 5;
      newBattery = Math.max(0, Math.min(100, newBattery));

      setSolarOutput(newSolar);
      setWindOutput(newWind);
      setGridDemand(newDemand);
      setBatteryLevel(newBattery);
      setEfficiency(85 + Math.random() * 10);

      setHistory(prev => [...prev.slice(-30), {
        time: new Date().toLocaleTimeString(),
        solar: newSolar,
        wind: newWind,
        demand: newDemand,
        battery: newBattery
      }]);
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, batteryLevel]);

  const totalGeneration = solarOutput + windOutput;
  const gridStatus = totalGeneration > gridDemand ? 'Surplus' : 'Deficit';

  return (
    <div className="simulation-container">
      <header className="header">
        <h1>⚡ Renewable Energy Simulation Dashboard</h1>
        <p>Real-time Energy Generation & Grid Management System</p>
      </header>

      <div className="control-panel">
        <button 
          className={`toggle-btn ${isRunning ? 'running' : 'stopped'}`}
          onClick={() => setIsRunning(!isRunning)}
        >
          {isRunning ? '⏸ Pause Simulation' : '▶ Start Simulation'}
        </button>
      </div>

      <div className="grid-container">
        {/* Solar Output */}
        <div className="card solar-card">
          <div className="card-header">☀️ Solar Output</div>
          <div className="value">{solarOutput} kW</div>
          <div className="bar-container">
            <div className="bar-fill" style={{ width: `${Math.min((solarOutput / 500) * 100, 100)}%`, backgroundColor: '#FDB813' }}></div>
          </div>
          <div className="status">Peak: 500 kW</div>
        </div>

        {/* Wind Output */}
        <div className="card wind-card">
          <div className="card-header">💨 Wind Output</div>
          <div className="value">{windOutput} kW</div>
          <div className="bar-container">
            <div className="bar-fill" style={{ width: `${Math.min((windOutput / 400) * 100, 100)}%`, backgroundColor: '#4ECDC4' }}></div>
          </div>
          <div className="status">Peak: 400 kW</div>
        </div>

        {/* Battery Level */}
        <div className="card battery-card">
          <div className="card-header">🔋 Battery Storage</div>
          <div className="value">{Math.round(batteryLevel)}%</div>
          <div className="bar-container">
            <div className="bar-fill" style={{ width: `${batteryLevel}%`, backgroundColor: batteryLevel > 50 ? '#95E1D3' : batteryLevel > 20 ? '#FFE66D' : '#FF6B6B' }}></div>
          </div>
          <div className="status">{batteryLevel > 75 ? 'Full' : batteryLevel > 25 ? 'Normal' : 'Low'}</div>
        </div>

        {/* Grid Demand */}
        <div className="card demand-card">
          <div className="card-header">📊 Grid Demand</div>
          <div className="value">{gridDemand} kW</div>
          <div className="bar-container">
            <div className="bar-fill" style={{ width: `${Math.min((gridDemand / 800) * 100, 100)}%`, backgroundColor: '#F38181' }}></div>
          </div>
          <div className="status">Avg: 600 kW</div>
        </div>

        {/* Total Generation */}
        <div className="card generation-card">
          <div className="card-header">⚡ Total Generation</div>
          <div className="value">{totalGeneration} kW</div>
          <div className="bar-container">
            <div className="bar-fill" style={{ width: `${Math.min((totalGeneration / 900) * 100, 100)}%`, backgroundColor: '#A8E6CF' }}></div>
          </div>
          <div className="status">{totalGeneration >= gridDemand ? '✓ Surplus' : '⚠ Deficit'}</div>
        </div>

        {/* System Efficiency */}
        <div className="card efficiency-card">
          <div className="card-header">🎯 Efficiency</div>
          <div className="value">{efficiency.toFixed(1)}%</div>
          <div className="bar-container">
            <div className="bar-fill" style={{ width: `${efficiency}%`, backgroundColor: '#AA96DA' }}></div>
          </div>
          <div className="status">Optimal Range</div>
        </div>
      </div>

      {/* Grid Status */}
      <div className={`status-banner ${gridStatus.toLowerCase()}`}>
        <h3>⚙️ Grid Status: {gridStatus}</h3>
        <p>Generation: {totalGeneration} kW | Demand: {gridDemand} kW | Balance: {totalGeneration - gridDemand} kW</p>
      </div>

      {/* Chart */}
      <div className="chart-container">
        <h3>📈 Energy Flow Timeline (Last 30 seconds)</h3>
        <svg width="100%" height="250" className="chart">
          {/* Solar Line */}
          <polyline 
            points={history.map((h, i) => `${(i / history.length) * 100}% ${100 - (h.solar / 500) * 80}%`).join(' ')}
            className="chart-line solar"
            strokeWidth="2"
          />
          
          {/* Wind Line */}
          <polyline 
            points={history.map((h, i) => `${(i / history.length) * 100}% ${100 - (h.wind / 400) * 80}%`).join(' ')}
            className="chart-line wind"
            strokeWidth="2"
          />

          {/* Demand Line */}
          <polyline 
            points={history.map((h, i) => `${(i / history.length) * 100}% ${100 - (h.demand / 800) * 80}%`).join(' ')}
            className="chart-line demand"
            strokeWidth="2"
          />
        </svg>
        <div className="chart-legend">
          <span style={{ color: '#FDB813' }}>■ Solar</span>
          <span style={{ color: '#4ECDC4' }}>■ Wind</span>
          <span style={{ color: '#F38181' }}>■ Demand</span>
        </div>
      </div>

      <footer className="footer">
        <p>Real-time renewable energy monitoring system • Last updated: {new Date().toLocaleTimeString()}</p>
      </footer>
    </div>
  );
};

export default EnergySimulation;
