export class ServiceContainer {
  private instances = new Map<string, any>();

  /**
   * Register a dependency instance in the container
   */
  register<T>(name: string, instance: T): void {
    this.instances.set(name, instance);
  }

  /**
   * Resolve a dependency from the container
   */
  resolve<T>(name: string): T {
    const instance = this.instances.get(name);
    if (!instance) {
      throw new Error(`Service Container Error: Dependency "${name}" cannot be resolved`);
    }
    return instance;
  }

  /**
   * Check if a dependency is registered
   */
  has(name: string): boolean {
    return this.instances.has(name);
  }

  /**
   * Remove a dependency from the container
   */
  unregister(name: string): void {
    this.instances.delete(name);
  }

  /**
   * Clear all registered dependencies
   */
  clear(): void {
    this.instances.clear();
  }
}

export const container = new ServiceContainer();
export default container;
