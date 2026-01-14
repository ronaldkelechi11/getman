/// <reference path="./vscode.d.ts" />
import { useState, useEffect } from 'react';
import './App.css';

const vscode = acquireVsCodeApi();

function App() {
  const [method, setMethod] = useState('GET');
  const [url, setUrl] = useState('');
  const [headers, setHeaders] = useState('');
  const [body, setBody] = useState('');
  const [response, setResponse] = useState<any>(null);

  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      const message = event.data;
      switch (message.command) {
        case 'response':
          setResponse(message);
          break;
        case 'loadRequest':
          setMethod(message.data.method);
          setUrl(message.data.url);
          setHeaders(JSON.stringify(message.data.headers || {}, null, 2));
          setBody(message.data.body || '');
          break;
      }
    };
    window.addEventListener('message', handleMessage);
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const handleSend = () => {
    setResponse(null); // Clear previous response
    try {
      const parsedHeaders = headers ? JSON.parse(headers) : {};
      vscode.postMessage({
        command: 'sendRequest',
        method,
        url,
        headers: parsedHeaders,
        body,
      });
    } catch (error) {
      alert('Invalid JSON in headers.');
    }
  };

  return (
    <div className="app">
      <div className="request-pane">
        <select value={method} onChange={(e) => setMethod(e.target.value)}>
          <option value="GET">GET</option>
          <option value="POST">POST</option>
          <option value="PUT">PUT</option>
          <option value="PATCH">PATCH</option>
          <option value="DELETE">DELETE</option>
        </select>
        <input
          type="text"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="https://api.example.com/data"
        />
        <button onClick={handleSend}>Send</button>
      </div>
      <div className="request-config-panes">
        <div className="pane">
          <h3>Headers</h3>
          <textarea
            value={headers}
            onChange={(e) => setHeaders(e.target.value)}
            placeholder='{ "Content-Type": "application/json" }'
          />
        </div>
        <div className="pane">
          <h3>Body</h3>
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder='{ "key": "value" }'
          />
        </div>
      </div>
      <div className="response-pane">
        {response ? (
          <div>
            {response.error ? (
              <pre>{JSON.stringify(response.error, null, 2)}</pre>
            ) : (
              <div>
                <div className="response-meta">
                  <span>Status: {response.data.status}</span>
                </div>
                <h3>Headers</h3>
                <pre>{JSON.stringify(response.data.headers, null, 2)}</pre>
                <h3>Body</h3>
                <pre>{JSON.stringify(response.data.data, null, 2)}</pre>
              </div>
            )}
          </div>
        ) : (
          <pre>Response will be displayed here</pre>
        )}
      </div>
    </div>
  );
}

export default App;
