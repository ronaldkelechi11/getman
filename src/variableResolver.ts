import { Request, Variable } from './types';

export class VariableResolver {
  constructor(private readonly variables: Variable[]) {}

  resolve(request: Request): Request {
    const resolvedRequest = { ...request };

    resolvedRequest.url = this.resolveString(request.url);

    if (resolvedRequest.headers) {
      for (const key in resolvedRequest.headers) {
        resolvedRequest.headers[key] = this.resolveString(resolvedRequest.headers[key]);
      }
    }

    if (resolvedRequest.body) {
      resolvedRequest.body = this.resolveString(resolvedRequest.body);
    }

    return resolvedRequest;
  }

  private resolveString(str: string): string {
    let resolvedString = str;
    for (const variable of this.variables) {
      const regex = new RegExp(`\\{\\{${variable.key}\\}\\}`, 'g');
      resolvedString = resolvedString.replace(regex, variable.value);
    }
    return resolvedString;
  }
}
