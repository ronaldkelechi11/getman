import * as vscode from 'vscode';
import * as fs from 'fs';
import * as path from 'path';
import { Collection, Environment, Variable } from './types';

export class StorageManager {
  private collectionsFilePath: string | undefined;
  private environmentsFilePath: string | undefined;
  private activeEnvironmentFilePath: string | undefined;
  private storagePath: string | undefined;

  constructor(private readonly context: vscode.ExtensionContext) {
    const workspaceFolder = vscode.workspace.workspaceFolders?.[0];
    if (workspaceFolder) {
      this.storagePath = path.join(workspaceFolder.uri.fsPath, '.getman');
      this.collectionsFilePath = path.join(this.storagePath, 'collections.json');
      this.environmentsFilePath = path.join(this.storagePath, 'environments.json');
      this.activeEnvironmentFilePath = path.join(this.storagePath, 'active_environment.json');
      this.ensureStorageDirExists();
    }
  }

  private ensureStorageDirExists() {
    if (this.storagePath && !fs.existsSync(this.storagePath)) {
      fs.mkdirSync(this.storagePath);
    }
  }

  public async getCollections(): Promise<Collection[]> {
    if (!this.collectionsFilePath) return [];
    try {
      const data = await fs.promises.readFile(this.collectionsFilePath, 'utf8');
      return JSON.parse(data) as Collection[];
    } catch (error) {
      return [];
    }
  }

  public async saveCollections(collections: Collection[]): Promise<void> {
    if (!this.collectionsFilePath) return;
    const data = JSON.stringify(collections, null, 2);
    await fs.promises.writeFile(this.collectionsFilePath, data, 'utf8');
  }

  public async getEnvironments(): Promise<Environment[]> {
    if (!this.environmentsFilePath) return [];
    try {
      const data = await fs.promises.readFile(this.environmentsFilePath, 'utf8');
      return JSON.parse(data) as Environment[];
    } catch (error) {
      return [];
    }
  }

  public async saveEnvironments(environments: Environment[]): Promise<void> {
    if (!this.environmentsFilePath) return;
    const data = JSON.stringify(environments, null, 2);
    await fs.promises.writeFile(this.environmentsFilePath, data, 'utf8');
  }

  public async getActiveEnvironment(): Promise<Environment | null> {
    if (!this.activeEnvironmentFilePath) return null;
    try {
      const data = await fs.promises.readFile(this.activeEnvironmentFilePath, 'utf8');
      return JSON.parse(data) as Environment;
    } catch (error) {
      return null;
    }
  }

  public async saveActiveEnvironment(environment: Environment): Promise<void> {
    if (!this.activeEnvironmentFilePath) return;
    const data = JSON.stringify(environment, null, 2);
    await fs.promises.writeFile(this.activeEnvironmentFilePath, data, 'utf8');
  }

  public async getActiveEnvironmentVariables(): Promise<Variable[]> {
    const activeEnv = await this.getActiveEnvironment();
    return activeEnv ? activeEnv.variables : [];
  }
}
