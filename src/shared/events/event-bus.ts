import { EventEmitter } from 'events';

export interface SystemEvent {
  id: string;
  name: string;
  timestamp: number;
  payload: any;
}

export class EventBus {
  private emitter: EventEmitter;

  constructor() {
    this.emitter = new EventEmitter();
    // Allow infinite listeners to prevent leak warnings on core buses
    this.emitter.setMaxListeners(0);
  }

  /**
   * Publish an event to the internal bus
   */
  emit(name: string, payload: any): void {
    const event: SystemEvent = {
      id: `evt-${Math.random().toString(36).substring(2, 11)}`,
      name,
      timestamp: Date.now(),
      payload,
    };
    this.emitter.emit(name, event);
  }

  /**
   * Subscribe a handler to a specific event
   */
  on(name: string, handler: (event: SystemEvent) => void): void {
    this.emitter.on(name, handler);
  }

  /**
   * Subscribe a handler to run once for an event
   */
  once(name: string, handler: (event: SystemEvent) => void): void {
    this.emitter.once(name, handler);
  }

  /**
   * Unsubscribe a handler from an event
   */
  off(name: string, handler: (event: SystemEvent) => void): void {
    this.emitter.off(name, handler);
  }

  /**
   * Unsubscribe all handlers from an event
   */
  removeAllListeners(name?: string): void {
    this.emitter.removeAllListeners(name);
  }
}

export const eventBus = new EventBus();
export default eventBus;
