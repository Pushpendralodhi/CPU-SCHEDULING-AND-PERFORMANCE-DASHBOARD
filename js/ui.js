/**
 * js/ui.js
 * Handles all DOM updates and binding data to the visual layer.
 */

window.UI = {
  perfChart: null,

  init() {
    this.initChart();
  },

  initChart() {
    const ctx = document.getElementById('performance-chart')?.getContext('2d');
    if (!ctx) return;
    
    // Setup Chart.js Line chart
    this.perfChart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Waiting Time', 'Turnaround', 'Response'],
        datasets: [{
          label: 'Current Metrics',
          data: [0, 0, 0],
          backgroundColor: [
            'rgba(59, 130, 246, 0.5)',
            'rgba(139, 92, 246, 0.5)',
            'rgba(6, 182, 212, 0.5)'
          ],
          borderColor: [
            'rgb(59, 130, 246)',
            'rgb(139, 92, 246)',
            'rgb(6, 182, 212)'
          ],
          borderWidth: 1,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { 
             beginAtZero: true,
             grid: { color: 'rgba(255,255,255,0.1)' },
             ticks: { color: '#94a3b8' }
          },
          x: {
             grid: { display: false },
             ticks: { color: '#94a3b8' }
          }
        }
      }
    });
  },

  renderProcessTable() {
    const state = window.SimulationState;
    const tbody = document.getElementById('process-tbody');
    tbody.innerHTML = '';
    
    state.processes.forEach((p, idx) => {
      const tr = document.createElement('tr');
      // Highlight running or completed
      if (state.runningProcess && state.runningProcess.pid === p.pid) {
        tr.className = 'running-process-row';
      } else if (state.completed.find(cp => cp.pid === p.pid)) {
         tr.className = 'completed-process-row';
      }

      tr.innerHTML = `
        <td>
          <span style="display:inline-block;width:12px;height:12px;border-radius:50%;background:${p.color || '#fff'};margin-right:8px;"></span>
          ${p.pid}
        </td>
        <td>${p.arrivalTime}</td>
        <td>${p.burstTime}</td>
        <td>${p.priority}</td>
        <td>
          <button class="btn btn-sm btn-danger" onclick="window.App.removeProcess('${p.pid}')" ${state.isRunning || state.currentTime > 0 ? 'disabled' : ''}>Del</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  },

  renderProcessTableIndicators() {
    this.renderProcessTable(); // Keep it simple by re-rendering to update rows
  },

  renderGantt() {
    const state = window.SimulationState;
    const chart = document.getElementById('gantt-chart');
    const timeDisplay = document.getElementById('current-time-display');
    
    if (state.ganttChart.length === 0) {
      chart.innerHTML = '<div id="gantt-empty">Waiting for simulation...</div>';
      timeDisplay.innerText = `Time: 0`;
      renderTimelineRuler('timeline-ruler', 0);
      return;
    }

    chart.innerHTML = '';
    const totalDuration = state.ganttChart[state.ganttChart.length - 1].end;

    state.ganttChart.forEach((block, idx) => {
      const blockDiv = document.createElement('div');
      blockDiv.className = `gantt-block ${block.pid === 'IDLE' ? 'idle' : ''} anim-enter`;
      
      const widthPercent = ((block.end - block.start) / totalDuration) * 100;
      blockDiv.style.width = `${widthPercent}%`;
      
      if (block.pid !== 'IDLE') {
        blockDiv.style.backgroundColor = block.color;
      }
      
      // Only show text if block is wide enough, fallback to CSS truncate
      blockDiv.innerHTML = `<span>${block.pid}</span>`;
      blockDiv.title = `${block.pid} [${block.start} - ${block.end}]`;
      
      chart.appendChild(blockDiv);
    });

    timeDisplay.innerText = `Time: ${state.currentTime}`;
    renderTimelineRuler('timeline-ruler', totalDuration);
  },

  renderReadyQueue() {
    const state = window.SimulationState;
    const container = document.getElementById('ready-queue-display');
    container.innerHTML = '';
    
    if (state.readyQueue.length === 0) {
      container.innerHTML = '<span style="color:var(--text-secondary);font-size:0.875rem;">Queue is empty</span>';
      return;
    }

    state.readyQueue.forEach(p => {
      const item = document.createElement('div');
      item.className = 'rq-item';
      item.style.backgroundColor = p.color || '#333';
      item.innerText = `${p.pid} (RT:${p.remainingTime})`;
      container.appendChild(item);
    });
  },

  renderMetrics() {
    const m = window.SimulationState.metrics;
    document.getElementById('metric-awt').innerText = m.avgWaitingTime.toFixed(2);
    document.getElementById('metric-atat').innerText = m.avgTurnaroundTime.toFixed(2);
    document.getElementById('metric-art').innerText = m.avgResponseTime.toFixed(2);
    document.getElementById('metric-tp').innerText = m.throughput.toFixed(3);
    document.getElementById('metric-cpu').innerText = m.cpuUtilization + '%';

    if (this.perfChart) {
      this.perfChart.data.datasets[0].data = [m.avgWaitingTime, m.avgTurnaroundTime, m.avgResponseTime];
      this.perfChart.update();
    }
  },

  syncControls() {
    const state = window.SimulationState;
    document.getElementById('btn-start').disabled = state.isRunning && !state.isPaused;
    document.getElementById('btn-pause').disabled = !state.isRunning || state.isPaused;
    document.getElementById('btn-step').disabled = state.isRunning && !state.isPaused; // Can step if paused or stopped
    
    // Disable inputs when running
    const inputsDisabled = state.isRunning || state.currentTime > 0;
    document.querySelectorAll('.tab').forEach(t => t.style.pointerEvents = inputsDisabled ? 'none' : 'auto');
    document.getElementById('time-quantum').disabled = inputsDisabled;
    document.getElementById('btn-add-process').disabled = inputsDisabled;
    document.getElementById('btn-preset').disabled = inputsDisabled;
    document.getElementById('speed-control').disabled = state.isRunning && !state.isPaused;
  }
};
