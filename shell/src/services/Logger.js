// Use one instance per app so callers never need to repeat the source name.
export class Logger {
  constructor(microfrontend) {
    this.microfrontend = microfrontend;
  }

  info(message, attributes) {
    this.write("info", message, attributes);
  }

  error(message, attributes) {
    this.write("error", message, attributes);
  }

  write(level, message, attributes = {}) {
    const customAttributes = { ...attributes, microfrontend: this.microfrontend };
    try {
      if (window.newrelic?.log) {
        window.newrelic.log(message, { level, customAttributes });
        return;
      }
    } catch {
      // A monitoring failure must not interrupt the application.
    }
    console[level](`[${this.microfrontend}] ${message}`, attributes);
  }
}
