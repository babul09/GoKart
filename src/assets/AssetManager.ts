import { Assets, type Texture } from 'pixi.js';

export type AssetProgress = (progress: number, label: string) => void;

export interface TilemapAsset {
  id: string;
  width: number;
  height: number;
  tileSize: number;
  layers: number[][];
}

export class AssetManager {
  private readonly tilemaps = new Map<string, TilemapAsset>();

  async loadAll(onProgress?: AssetProgress): Promise<void> {
    onProgress?.(0.15, 'Preparing renderer');
    await this.delay(120);
    onProgress?.(0.42, 'Registering placeholder sprites');
    await this.delay(120);
    onProgress?.(0.7, 'Preparing audio buses');
    await this.delay(120);
    onProgress?.(1, 'Ready');
  }

  async loadSprites(bundle: Record<string, string>): Promise<Record<string, Texture>> {
    const entries = Object.entries(bundle);
    const loaded: Record<string, Texture> = {};

    for (const [key, url] of entries) {
      loaded[key] = await Assets.load<Texture>(url);
    }

    return loaded;
  }

  async loadTilemap(id: string, url: string): Promise<TilemapAsset> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load tilemap ${id}: ${response.status}`);
    }

    const tilemap = (await response.json()) as TilemapAsset;
    this.tilemaps.set(id, tilemap);
    return tilemap;
  }

  getTilemap(id: string): TilemapAsset | undefined {
    return this.tilemaps.get(id);
  }

  async loadFont(name: string, url: string): Promise<void> {
    const font = new FontFace(name, `url(${url})`);
    await font.load();
    document.fonts.add(font);
  }

  async loadSound(url: string): Promise<ArrayBuffer> {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to load sound: ${url}`);
    }
    return response.arrayBuffer();
  }

  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }
}
