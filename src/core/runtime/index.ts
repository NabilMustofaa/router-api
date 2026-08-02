import { HealthStatus } from '../../types/index.js';
import { container } from '../../shared/container/index.js';
import { eventBus } from '../../shared/events/event-bus.js';

export interface Engine {
  id: string;
  initialize(): Promise<void>;
  start(): Promise<void>;
  stop(): Promise<void>;
  health(): Promise<HealthStatus>;
}

export type RuntimeState =
  | 'CREATED'
  | 'INITIALIZING'
  | 'STARTING'
  | 'READY'
  | 'STOPPING'
  | 'STOPPED'
  | 'FAILED';

const STATE_ORDER: RuntimeState[] = [
  'CREATED',
  'INITIALIZING',
  'STARTING',
  'READY',
  'STOPPING',
  'STOPPED',
];

export class Runtime {
  private state: RuntimeState = 'CREATED';
  private engines: Engine[] = [];

  constructor() {
    // Register core singleton handlers in container on boot
    container.register('eventBus', eventBus);
  }

  /**
   * Get the current state of the runtime
   */
  getState(): RuntimeState {
    return this.state;
  }

  /**
   * Register a subsystem engine to be managed by the runtime lifecycle
   */
  registerEngine(engine: Engine): void {
    this.engines.push(engine);
    container.register(engine.id, engine);
    console.log(`[Runtime] Registered lifecycle engine: "${engine.id}"`);
  }

  /**
   * Perform state machine transition checks and emit transition events
   */
  private transition(newState: RuntimeState) {
    if (newState === 'FAILED') {
      this.state = 'FAILED';
      eventBus.emit('runtime.failed', { timestamp: Date.now() });
      return;
    }

    const currentIdx = STATE_ORDER.indexOf(this.state);
    const newIdx = STATE_ORDER.indexOf(newState);

    if (newIdx !== currentIdx + 1) {
      throw new Error(`[Runtime] Invalid state transition requested: ${this.state} -> ${newState}`);
    }

    this.state = newState;
    eventBus.emit(`runtime.${newState.toLowerCase()}`, { timestamp: Date.now() });
    console.log(`[Runtime] State transitioned to ${newState}`);
  }

  /**
   * Initialize all registered engines in sequence
   */
  async initialize(): Promise<void> {
    this.transition('INITIALIZING');
    try {
      for (const engine of this.engines) {
        console.log(`[Runtime] Initializing engine: "${engine.id}"`);
        await engine.initialize();
      }
    } catch (err: any) {
      console.error('[Runtime] Initialization sequence aborted due to error:', err);
      this.transition('FAILED');
      throw err;
    }
  }

  /**
   * Start all initialized engines in sequence
   */
  async start(): Promise<void> {
    this.transition('STARTING');
    try {
      for (const engine of this.engines) {
        console.log(`[Runtime] Starting engine: "${engine.id}"`);
        await engine.start();
      }
      this.transition('READY');
    } catch (err: any) {
      console.error('[Runtime] Startup sequence aborted due to error:', err);
      this.transition('FAILED');
      throw err;
    }
  }

  /**
   * Stop all active engines in reverse registration order (graceful shutdown)
   */
  async stop(): Promise<void> {
    this.transition('STOPPING');
    try {
      const reverseEngines = [...this.engines].reverse();
      for (const engine of reverseEngines) {
        console.log(`[Runtime] Gracefully stopping engine: "${engine.id}"`);
        await engine.stop();
      }
      this.transition('STOPPED');
    } catch (err: any) {
      console.error('[Runtime] Graceful shutdown encountered errors:', err);
      this.transition('FAILED');
      throw err;
    }
  }

  /**
   * Aggregate health statuses across all registered engine nodes
   */
  async getHealth(): Promise<{ status: string; details: Record<string, HealthStatus> }> {
    let overallStatus = 'UP';
    const details: Record<string, HealthStatus> = {};

    for (const engine of this.engines) {
      try {
        const h = await engine.health();
        details[engine.id] = h;
        if (h.status === 'DOWN' || h.status === 'DEGRADED') {
          overallStatus = 'DEGRADED';
        }
      } catch (err: any) {
        overallStatus = 'DEGRADED';
        details[engine.id] = {
          component: engine.id,
          status: 'DOWN',
          details: { error: err.message || err },
        };
      }
    }

    if (this.state === 'FAILED') {
      overallStatus = 'DOWN';
    }

    return {
      status: overallStatus,
      details,
    };
  }
}

export const runtime = new Runtime();
export default runtime;
