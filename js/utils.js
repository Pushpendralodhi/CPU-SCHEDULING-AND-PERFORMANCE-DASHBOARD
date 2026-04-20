/**
 * js/utils.js
 * Utility functions for colors, metrics, and DOM helpers
 */

const PROCESS_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#84cc16', '#22c55e', 
  '#06b6d4', '#3b82f6', '#6366f1', '#a855f7', '#d946ef', '#f43f5e'
];

function assignProcessColor(index) {
  return PROCESS_COLORS[index % PROCESS_COLORS.length];
}

/**
 * Calculates final metrics based on completed processes
 */
function calculateMetrics(completedProcesses, state) {
  const n = completedProcesses.length;
  if (n === 0) {
    return {
      avgWaitingTime: 0,
      avgTurnaroundTime: 0,
      avgResponseTime: 0,
      throughput: 0,
      cpuUtilization: 0
    };
  }

  let totalWt = 0;
  let totalTat = 0;
  let totalRt = 0;
  let busyTime = 0;

  completedProcesses.forEach(p => {
    totalWt += p.waitingTime;
    totalTat += p.turnaroundTime;
    totalRt += p.responseTime;
    busyTime += p.burstTime;
  });

  const totalTime = state.currentTime;

  return {
    avgWaitingTime: parseFloat((totalWt / n).toFixed(2)),
    avgTurnaroundTime: parseFloat((totalTat / n).toFixed(2)),
    avgResponseTime: parseFloat((totalRt / n).toFixed(2)),
    throughput: parseFloat((n / totalTime).toFixed(3)) || 0,
    cpuUtilization: parseFloat(((busyTime / totalTime) * 100).toFixed(2)) || 0
  };
}

/**
 * Renders the timeline ticks to the DOM
 */
function renderTimelineRuler(containerId, maxTime) {
  const container = document.getElementById(containerId);
  if (!container) return;
  
  container.innerHTML = '';
  // Generate ticks
  for (let i = 0; i <= maxTime; i++) {
    const tick = document.createElement('div');
    tick.className = 'tick';
    // Style left based on percentage
    tick.style.left = maxTime > 0 ? `${(i / maxTime) * 100}%` : '0%';
    tick.innerText = i;
    container.appendChild(tick);
  }
}
