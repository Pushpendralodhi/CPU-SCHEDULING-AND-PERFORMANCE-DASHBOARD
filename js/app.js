/**
 * js/app.js
 * Main entry point, Event binding, and Application coordination
 */

window.App = {
  init() {
    window.UI.init();
    this.bindEvents();
    this.loadPreset(); // Default data
    window.UI.syncControls();
  },

  bindEvents() {
    // Add Process
    document.getElementById('btn-add-process').addEventListener('click', () => {
      const pid = document.getElementById('add-pid').value.trim();
      const at = parseInt(document.getElementById('add-at').value);
      const bt = parseInt(document.getElementById('add-bt').value);
      const pri = parseInt(document.getElementById('add-pri').value);

      if (!pid || isNaN(at) || isNaN(bt) || isNaN(pri)) {
        alert("Please fill all fields with valid numbers.");
        return;
      }

      if (window.SimulationState.processes.find(p => p.pid === pid)) {
         alert("PID must be unique!");
         return;
      }

      const p = createProcess(pid, at, bt, pri);
      p.color = assignProcessColor(window.SimulationState.processes.length);
      window.SimulationState.processes.push(p);

      window.UI.renderProcessTable();
      
      // clear inputs
      document.getElementById('add-pid').value = `P${window.SimulationState.processes.length + 1}`;
    });

    // Preset
    document.getElementById('btn-preset').addEventListener('click', () => {
       this.loadPreset();
    });

    // Tabs / Algo selection
    document.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', (e) => {
        if (window.SimulationState.isRunning || window.SimulationState.currentTime > 0) return;
        
        document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
        e.target.classList.add('active');
        
        const algo = e.target.getAttribute('data-algo');
        window.SimulationState.algorithm = algo;

        if (algo === 'RR') {
          document.getElementById('quantum-container').classList.remove('hidden');
        } else {
          document.getElementById('quantum-container').classList.add('hidden');
        }
      });
    });

    // Speed Control
    document.getElementById('speed-control').addEventListener('change', (e) => {
      window.SimulationState.speedMs = parseInt(e.target.value);
    });

    // Step Mode Toggle
    document.getElementById('toggle-step-mode').addEventListener('change', (e) => {
      window.SimulationState.isStepMode = e.target.checked;
    });

    // Controls
    document.getElementById('btn-start').addEventListener('click', () => this.start());
    document.getElementById('btn-pause').addEventListener('click', () => this.pause());
    document.getElementById('btn-step').addEventListener('click', () => this.step());
    document.getElementById('btn-reset').addEventListener('click', () => this.reset());
  },

  loadPreset() {
    window.SimulationState.processes = [
      createProcess('P1', 0, 5, 2),
      createProcess('P2', 1, 3, 1),
      createProcess('P3', 2, 8, 4),
      createProcess('P4', 3, 6, 3)
    ].map((p, idx) => ({ ...p, color: assignProcessColor(idx) }));
    
    document.getElementById('add-pid').value = "P5"; // Next logical PID
    window.UI.renderProcessTable();
  },

  removeProcess(pid) {
    if (window.SimulationState.isRunning || window.SimulationState.currentTime > 0) return;
    window.SimulationState.processes = window.SimulationState.processes.filter(p => p.pid !== pid);
    window.UI.renderProcessTable();
  },

  validateState() {
    const s = window.SimulationState;
    if (s.processes.length === 0) {
      alert("Please add at least one process.");
      return false;
    }
    if (s.algorithm === 'RR') {
      const q = parseInt(document.getElementById('time-quantum').value);
      if (isNaN(q) || q <= 0) {
        document.getElementById('quantum-error').classList.remove('hidden');
        return false;
      }
      document.getElementById('quantum-error').classList.add('hidden');
      s.timeQuantum = q;
    }
    return true;
  },

  start() {
    if (!this.validateState()) return;

    const state = window.SimulationState;
    
    // Only init if starting fresh
    if (state.currentTime === 0 && !state.isPaused) {
       window.Engine.initSimulation();
    }
    
    state.isRunning = true;
    state.isPaused = false;
    window.UI.syncControls();

    if (!state.isStepMode) {
      window.Engine.runFull();
    } else {
      // Step-by-step Interval
      state.intervalId = setInterval(() => {
        window.Engine.step();
        if (!state.isRunning) {
           clearInterval(state.intervalId);
        }
      }, state.speedMs);
    }
  },

  pause() {
    const state = window.SimulationState;
    state.isRunning = false;
    state.isPaused = true;
    if (state.intervalId) {
       clearInterval(state.intervalId);
       state.intervalId = null;
    }
    window.UI.syncControls();
  },

  step() {
    if (!this.validateState()) return;

    const state = window.SimulationState;
    if (state.currentTime === 0 && !state.isPaused) {
       window.Engine.initSimulation();
    }

    state.isRunning = true;
    state.isPaused = true; // Stay paused after 1 step
    window.Engine.step();
    window.UI.syncControls();
  },

  reset() {
    resetSimulationState();
    window.UI.renderGantt();
    window.UI.renderMetrics();
    window.UI.renderReadyQueue();
    window.UI.renderProcessTableIndicators();
    window.UI.syncControls();
  }
};

// Boot App
document.addEventListener('DOMContentLoaded', () => {
   window.App.init();
});
