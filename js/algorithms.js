/**
 * js/algorithms.js
 * Definitions for CPU scheduling strategies.
 * Each returns the process that should run next.
 */

window.Algorithms = {
  FCFS: {
    // Arrival simply adds to ready queue
    onArrival: (queue, process) => queue.push(process),
    
    // Non-preemptive: If current is running, keep it. Else pick first in queue.
    pickNext: (queue, runningProcess) => {
      if (runningProcess) return runningProcess;
      if (queue.length > 0) return queue.shift();
      return null;
    }
  },
  
  SJF_NP: {
    onArrival: (queue, process) => {
      queue.push(process);
      // Sort immediately by burstTime (Shortest Job First)
      queue.sort((a, b) => {
        if (a.burstTime === b.burstTime) return a.arrivalTime - b.arrivalTime;
        return a.burstTime - b.burstTime;
      });
    },
    
    pickNext: (queue, runningProcess) => {
      if (runningProcess) return runningProcess; // Non-preemptive
      if (queue.length > 0) return queue.shift();
      return null;
    }
  },
  
  SJF_P: { // SRTF
    onArrival: (queue, process) => {
      queue.push(process);
      queue.sort((a, b) => {
        if (a.remainingTime === b.remainingTime) return a.arrivalTime - b.arrivalTime;
        return a.remainingTime - b.remainingTime;
      });
    },
    
    pickNext: (queue, runningProcess) => {
      if (!runningProcess) {
        if (queue.length > 0) return queue.shift();
        return null;
      }
      // Preemptive: check if queue has shorter remaining time
      if (queue.length > 0 && queue[0].remainingTime < runningProcess.remainingTime) {
        const next = queue.shift();
        // Return current to queue
        Algorithms.SJF_P.onArrival(queue, runningProcess);
        return next;
      }
      return runningProcess;
    }
  },
  
  RR: {
    onArrival: (queue, process) => queue.push(process), // new arrivals go to back
    
    /**
     * For RR, the engine handles the quantum context switch.
     * The engine will push the active process to the back *after* new arrivals 
     * if the quantum expires.
     */
    pickNext: (queue, runningProcess) => {
      if (runningProcess) return runningProcess;
      if (queue.length > 0) return queue.shift();
      return null;
    }
  },
  
  PRIO_NP: {
    onArrival: (queue, process) => {
      queue.push(process);
      // Lower number = higher priority
      queue.sort((a, b) => {
        if (a.priority === b.priority) return a.arrivalTime - b.arrivalTime;
        return a.priority - b.priority;
      });
    },
    
    pickNext: (queue, runningProcess) => {
      if (runningProcess) return runningProcess;
      if (queue.length > 0) return queue.shift();
      return null;
    }
  },
  
  PRIO_P: {
    onArrival: (queue, process) => {
      queue.push(process);
      queue.sort((a, b) => {
        if (a.priority === b.priority) return a.arrivalTime - b.arrivalTime;
        return a.priority - b.priority;
      });
    },
    
    pickNext: (queue, runningProcess) => {
      if (!runningProcess) {
        if (queue.length > 0) return queue.shift();
        return null;
      }
      // Preemptive: check if queue has higher priority (lower value)
      if (queue.length > 0 && queue[0].priority < runningProcess.priority) {
        const next = queue.shift();
        Algorithms.PRIO_P.onArrival(queue, runningProcess);
        return next;
      }
      return runningProcess;
    }
  }
};
