import React from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
);

const WeatherChart = ({ forecastData, unit }) => {
  const labels = forecastData.map(day => 
    new Date(day.date * 1000).toLocaleDateString('en-US', { weekday: 'short' })
  );
  
  const tempMax = forecastData.map(day => Math.round(day.tempMax));
  const tempMin = forecastData.map(day => Math.round(day.tempMin));
  
  const data = {
    labels,
    datasets: [
      {
        label: `Max Temperature (°${unit === 'metric' ? 'C' : 'F'})`,
        data: tempMax,
        borderColor: 'rgba(255, 99, 132, 1)',
        backgroundColor: 'rgba(255, 99, 132, 0.2)',
        fill: true,
        tension: 0.4
      },
      {
        label: `Min Temperature (°${unit === 'metric' ? 'C' : 'F'})`,
        data: tempMin,
        borderColor: 'rgba(54, 162, 235, 1)',
        backgroundColor: 'rgba(54, 162, 235, 0.2)',
        fill: true,
        tension: 0.4
      }
    ]
  };
  
  const options = {
    responsive: true,
    plugins: {
      legend: {
        position: 'top',
        labels: {
          color: 'white',
          font: {
            size: 12
          }
        }
      },
      title: {
        display: true,
        text: 'Temperature Trend',
        color: 'white',
        font: {
          size: 16,
          weight: 'bold'
        }
      },
      tooltip: {
        mode: 'index',
        intersect: false,
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        titleColor: 'white',
        bodyColor: 'white'
      }
    },
    scales: {
      y: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: 'white'
        }
      },
      x: {
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        },
        ticks: {
          color: 'white'
        }
      }
    }
  };
  
  return (
    <div className="chart-container glass" style={{ padding: '20px', marginTop: '20px' }}>
      <Line data={data} options={options} />
    </div>
  );
};

export default WeatherChart;