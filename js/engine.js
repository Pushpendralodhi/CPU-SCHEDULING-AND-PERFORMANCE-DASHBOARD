/**
 * js/engine.js
 * The core step-by-step state machine runner
 */

const Engine = {
  currentQuantumTracker: 0,
  targetProcessesLength: 0,
  liveProcesses: [],

  initSimulation() {
    const state = window.SimulationState;
    resetSimulationState();
    
    // Deep clone user inputs for simulation mutability
    this.liveProcesses = state.processes.map((p, index) => {
      const pClone = { ...p, color: assignProcessColor(index) };
      pClone.remainingTime = p.burstTime;
      return pClone;
    });
    
    this.targetProcessesLength = this.liveProcesses.length;
    this.currentQuantumTracker = 0;
  },

  step() {
    const state = window.SimulationState;
    if (state.completed.length === this.targetProcessesLength && this.targetProcessesLength > 0) {
      this.finishSimulation();
      return;
    }

    const algoLogic = window.Algorithms[state.algorithm];

    // 1. Check for incoming processes at currentTime
    const arrivingNow = this.liveProcesses.filter(p => p.arrivalTime === state.currentTime);
    arrivingNow.forEach(p => {
      algoLogic.onArrival(state.readyQueue, p);
    });

    // 2. Specialized Round Robin Logic for Preemption based on Quantum
    if (state.algorithm === window.ALGORITHMS.RR && state.runningProcess) {
      if (this.currentQuantumTracker === state.timeQuantum) {
        // Quantum expired: Preempt!
        // Re-inserting unfinished process at the end of the queue 
        // Note: New arrivals were just appended, so re-inserting now puts the current process perfectly after new arrivals.
        algoLogic.onArrival(state.readyQueue, state.runningProcess);
        state.runningProcess = null;
        this.currentQuantumTracker = 0;
      }
    }

    // 3. Pick Next Process
    let selectedProcess = algoLogic.pickNext(state.readyQueue, state.runningProcess);

    // If a different process is selected, switch context
    if (selectedProcess !== state.runningProcess) {
      state.runningProcess = selectedProcess;
      this.currentQuantumTracker = 0; // Reset quantum tracker for the new process
    }

    // 4. Update Gantt Chart (merge consecutive blocks)
    const activePid = state.runningProcess ? state.runningProcess.pid : "IDLE";
    const activeColor = state.runningProcess ? state.runningProcess.color : "transparent";

    if (state.ganttChart.length > 0) {
      const lastBlock = state.ganttChart[state.ganttChart.length - 1];
      if (lastBlock.pid === activePid) {
        lastBlock.end = state.currentTime + 1; // Merge
      } else {
        state.ganttChart.push({ pid: activePid, start: state.currentTime, end: state.currentTime + 1, color: activeColor });
      }
    } else {
      state.ganttChart.push({ pid: activePid, start: state.currentTime, end: state.currentTime + 1, color: activeColor });
    }

    // 5. Execute 1 Unit of Time
    if (state.runningProcess) {
      if (state.runningProcess.startTime === undefined) {
        state.runningProcess.startTime = state.currentTime;
        // Correct response time rule
        state.runningProcess.responseTime = state.runningProcess.startTime - state.runningProcess.arrivalTime;
      }
      
      state.runningProcess.remainingTime -= 1;
      this.currentQuantumTracker += 1;

      if (state.runningProcess.remainingTime === 0) {
        // Process Completed
        state.runningProcess.completionTime = state.currentTime + 1;
        state.runningProcess.turnaroundTime = state.runningProcess.completionTime - state.runningProcess.arrivalTime;
        state.runningProcess.waitingTime = state.runningProcess.turnaroundTime - state.runningProcess.burstTime;
        
        state.completed.push(state.runningProcess);
        state.runningProcess = null;
        this.currentQuantumTracker = 0;
      }
    }

    // End of tick
    state.currentTime += 1;
    state.metrics = calculateMetrics(state.completed, state);

    // Update UI View
    if (window.UI) {
      window.UI.renderGantt();
      window.UI.renderMetrics();
      window.UI.renderReadyQueue();
      window.UI.renderProcessTableIndicators();
    }
  },

  runFull() {
    while (window.SimulationState.completed.length < this.targetProcessesLength) {
      this.step();
    }
    this.finishSimulation();
  },

  finishSimulation() {
    const state = window.SimulationState;
    state.isRunning = false;
    state.isPaused = false;
    if (state.intervalId) {
      clearInterval(state.intervalId);
      state.intervalId = null;
    }
    if (window.UI) window.UI.syncControls();
  }
};

window.Engine = Engine;
