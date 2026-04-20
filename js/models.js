/**
 * js/models.js
 * Defines the core state structures and constants for the UI simulator
 */

window.ALGORITHMS = {
  FCFS: 'FCFS',
  SJF_NP: 'SJF_NP',
  SJF_P: 'SJF_P',
  RR: 'RR',
  PRIO_NP: 'PRIO_NP',
  PRIO_P: 'PRIO_P'
};

// Global Application State acting like React Context
window.SimulationState = {
  // Input configuration
  processes: [],           // Source of truth for inputs
  algorithm: window.ALGORITHMS.FCFS,
  timeQuantum: 2,          // Default for Round Robin
  
  // Simulation Engine State
  currentTime: 0,
  readyQueue: [],          // Currently ready processes based on currentTime
  runningProcess: null,    // The process currently holding the CPU
  completed: [],           // Processes that finished execution
  ganttChart: [],          // [{ pid, start, end, color }]
  
  // Execution Control
  isRunning: false,
  isPaused: false,
  isStepMode: true,
  speedMs: 800,            // Execution interval
  intervalId: null,        // For full execution playback
  
  // Performance
  metrics: {
    avgWaitingTime: 0,
    avgTurnaroundTime: 0,
    avgResponseTime: 0,
    throughput: 0,
    cpuUtilization: 0
  }
};

/**
 * Creates a new Process instance from user input
 */
function createProcess(pid, arrivalTime, burstTime, priority) {
  return {
    pid: pid,
    arrivalTime: parseInt(arrivalTime),
    burstTime: parseInt(burstTime),
    priority: parseInt(priority),
    // State variables
    remainingTime: parseInt(burstTime),
    completionTime: undefined,
    waitingTime: undefined,
    turnaroundTime: undefined,
    responseTime: undefined,
    startTime: undefined,
    color: null // Will be assigned later
  };
}

/**
 * Reset only the simulation state (keep processes and config)
 */
function resetSimulationState() {
  const state = window.SimulationState;
  state.currentTime = 0;
  state.readyQueue = [];
  state.runningProcess = null;
  state.completed = [];
  state.ganttChart = [];
  state.isRunning = false;
  state.isPaused = false;
  state.metrics = {
    avgWaitingTime: 0,
    avgTurnaroundTime: 0,
    avgResponseTime: 0,
    throughput: 0,
    cpuUtilization: 0
  };
  clearInterval(state.intervalId);
  state.intervalId = null;
  
  // Reset process dynamic flags
  state.processes.forEach(p => {
    p.remainingTime = p.burstTime;
    p.completionTime = undefined;
    p.waitingTime = undefined;
    p.turnaroundTime = undefined;
    p.responseTime = undefined;
    p.startTime = undefined;
  });
}
