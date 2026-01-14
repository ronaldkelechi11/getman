export interface Request {
  id: string;
  name: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  url: string;
  headers?: { [key: string]: string };
  body?: string;
}

export interface Collection {
  id: string;
  name: string;
  requests: Request[];
}

export interface Variable {
  key: string;
  value: string;
}

export interface Environment {
  id: string;
  name: string;
  variables: Variable[];
}
