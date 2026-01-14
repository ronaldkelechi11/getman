import * as vscode from 'vscode';
import { StorageManager } from './storageManager';
import { Collection, Request } from './types';

export class SidebarProvider implements vscode.TreeDataProvider<TreeItem> {
  private _onDidChangeTreeData: vscode.EventEmitter<TreeItem | undefined | null | void> = new vscode.EventEmitter<TreeItem | undefined | null | void>();
  readonly onDidChangeTreeData: vscode.Event<TreeItem | undefined | null | void> = this._onDidChangeTreeData.event;

  private storageManager: StorageManager;

  constructor(private readonly context: vscode.ExtensionContext) {
    this.storageManager = new StorageManager(context);
  }

  refresh(): void {
    this._onDidChangeTreeData.fire();
  }

  getTreeItem(element: TreeItem): vscode.TreeItem {
    return element;
  }

  async getChildren(element?: TreeItem): Promise<TreeItem[]> {
    if (element) {
      if (element.contextValue === 'collection') {
        const collection = (element as CollectionTreeItem).collection;
        return collection.requests.map(request => new RequestTreeItem(request, collection));
      }
      return []; // No children for requests
    } else {
      const collections = await this.storageManager.getCollections();
      return collections.map(collection => new CollectionTreeItem(collection));
    }
  }
}

class TreeItem extends vscode.TreeItem {
  constructor(
    public readonly label: string,
    public readonly collapsibleState: vscode.TreeItemCollapsibleState,
    public readonly command?: vscode.Command
  ) {
    super(label, collapsibleState);
  }
}

class CollectionTreeItem extends TreeItem {
  contextValue = 'collection';

  constructor(public readonly collection: Collection) {
    super(collection.name, vscode.TreeItemCollapsibleState.Collapsed);
  }
}

class RequestTreeItem extends TreeItem {
  contextValue = 'request';

  constructor(public readonly request: Request, public readonly collection: Collection) {
    super(request.name, vscode.TreeItemCollapsibleState.None, {
      command: 'getman.start',
      title: '',
      arguments: [request, collection],
    });
  }
}
