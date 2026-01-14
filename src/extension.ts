import * as vscode from 'vscode';
import { SidebarProvider } from './sidebarProvider';
import axios from 'axios';
import { StorageManager } from './storageManager';
import { Collection, Request, Environment } from './types';
import { v4 as uuidv4 } from 'uuid';
import { VariableResolver } from './variableResolver';

export function activate(context: vscode.ExtensionContext) {
  const storageManager = new StorageManager(context);
  const sidebarProvider = new SidebarProvider(context);
  vscode.window.registerTreeDataProvider('getman-sidebar', sidebarProvider);

  const statusBarItem = vscode.window.createStatusBarItem(vscode.StatusBarAlignment.Right, 100);
  context.subscriptions.push(statusBarItem);

  const updateStatusBar = async () => {
    const activeEnv = await storageManager.getActiveEnvironment();
    if (activeEnv) {
      statusBarItem.text = `$(globe) ${activeEnv.name}`;
      statusBarItem.tooltip = 'Switch Getman Environment';
    } else {
      statusBarItem.text = `$(globe) No Environment`;
      statusBarItem.tooltip = 'Select a Getman Environment';
    }
    statusBarItem.show();
  };

  context.subscriptions.push(
    vscode.commands.registerCommand('getman.switchEnvironment', async () => {
      const environments = await storageManager.getEnvironments();
      const items = environments.map(env => ({ label: env.name, environment: env }));
      const selected = await vscode.window.showQuickPick(items, { placeHolder: 'Select an environment' });

      if (selected) {
        await storageManager.saveActiveEnvironment(selected.environment);
        updateStatusBar();
      }
    })
  );

  statusBarItem.command = 'getman.switchEnvironment';

  context.subscriptions.push(
    vscode.commands.registerCommand('getman.createEnvironment', async () => {
      const envName = await vscode.window.showInputBox({ prompt: 'Enter environment name' });
      if (envName) {
        const environments = await storageManager.getEnvironments();
        const newEnvironment: Environment = {
          id: uuidv4(),
          name: envName,
          variables: [],
        };
        environments.push(newEnvironment);
        await storageManager.saveEnvironments(environments);
        updateStatusBar();
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('getman.createRequest', async () => {
      const collections = await storageManager.getCollections();
      let collection: Collection | undefined;

      if (collections.length === 0) {
        const newCollection: Collection = { id: uuidv4(), name: 'My Collection', requests: [] };
        collections.push(newCollection);
        collection = newCollection;
      } else if (collections.length === 1) {
        collection = collections[0];
      } else {
        const items = collections.map(c => ({ label: c.name, collection: c }));
        const selected = await vscode.window.showQuickPick(items, { placeHolder: 'Select a collection' });
        if (selected) {
          collection = selected.collection;
        }
      }

      if (collection) {
        const requestName = await vscode.window.showInputBox({ prompt: 'Enter request name' });
        if (requestName) {
          const newRequest: Request = {
            id: uuidv4(),
            name: requestName,
            method: 'GET',
            url: '',
          };
          collection.requests.push(newRequest);
          await storageManager.saveCollections(collections);
          sidebarProvider.refresh();
        }
      }
    })
  );

  let disposable = vscode.commands.registerCommand('getman.start', (request?: Request, collection?: Collection) => {
    const panel = vscode.window.createWebviewPanel(
      'getman',
      'Getman',
      vscode.ViewColumn.One,
      {
        enableScripts: true,
        localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, 'webview-ui', 'dist')]
      }
    );

    getWebviewContent(panel.webview, context.extensionUri).then(html => {
      panel.webview.html = html;
    });

    if (request) {
      panel.webview.postMessage({ command: 'loadRequest', data: request });
    }

    panel.webview.onDidReceiveMessage(
      async message => {
        switch (message.command) {
          case 'sendRequest':
            try {
              const activeVars = await storageManager.getActiveEnvironmentVariables();
              const resolver = new VariableResolver(activeVars);
              const resolvedRequest = resolver.resolve({
                id: '', // Not needed for sending
                name: '', // Not needed for sending
                method: message.method,
                url: message.url,
                headers: message.headers,
                body: message.body
              });

              const response = await axios({
                method: resolvedRequest.method,
                url: resolvedRequest.url,
                headers: resolvedRequest.headers,
                data: resolvedRequest.body,
              });
              panel.webview.postMessage({
                command: 'response',
                data: {
                  status: response.status,
                  headers: response.headers,
                  data: response.data,
                }
              });
            } catch (error: any) {
              panel.webview.postMessage({
                command: 'response',
                error: {
                  message: error.message,
                  response: error.response ? {
                    status: error.response.status,
                    headers: error.response.headers,
                    data: error.response.data,
                  } : undefined
                }
              });
            }
            return;
        }
      },
      undefined,
      context.subscriptions
    );
  });

  context.subscriptions.push(disposable);
  updateStatusBar();
}

async function getWebviewContent(webview: vscode.Webview, extensionUri: vscode.Uri): Promise<string> {
    const buildPath = vscode.Uri.joinPath(extensionUri, 'webview-ui', 'dist');
    const indexPath = vscode.Uri.joinPath(buildPath, 'index.html');
    const indexHtml = await vscode.workspace.fs.readFile(indexPath).then(buffer => new TextDecoder('utf-8').decode(buffer));

    // Replace asset paths with vscode-resource URIs
    const updatedHtml = indexHtml.replace(
        /(href|src)="(\/assets\/[^"]+)"/g,
        `$1="${webview.asWebviewUri(vscode.Uri.joinPath(buildPath, '$2'))}"`
    );

    return updatedHtml;
}

export function deactivate() {}
