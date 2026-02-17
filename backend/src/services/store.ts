export type FileMode = 'once' | 'timed';

export interface FileRecord {
  token: string;
  filename: string;
  storedName: string;
  mimetype: string;
  size: number;
  mode: FileMode;
  expiresAt: number;
  used: boolean;
}

class FileStore {
  private map = new Map<string, FileRecord>();

  set(token: string, record: FileRecord) {
    this.map.set(token, record);
  }

  get(token: string): FileRecord | null {
    const record = this.map.get(token);
    if (!record) return null;
    if (record.used) return null;
    if (Date.now() > record.expiresAt) return null;
    return record;
  }

  consume(token: string): { storedName: string; filename: string; mimetype: string } | null {
    const record = this.map.get(token);
    if (!record) return null;
    if (record.used) return null;
    if (Date.now() > record.expiresAt) return null;

    this.map.delete(token);
    return {
      storedName: record.storedName,
      filename: record.filename,
      mimetype: record.mimetype,
    }
  }

  getExpired(): FileRecord[] {
    const now = Date.now();
    const expired: FileRecord[] = [];
    for (const record of this.map.values()) {
      if (record.used || now > record.expiresAt) {
        expired.push(record);
      }
    }
    return expired;
  }

  delete(token: string) {
    this.map.delete(token);
  }

  getAllStoredNames() {
    const names = new Set<string>();
    for (const record of this.map.values()) {
      names.add(record.storedName);
    }
    return names;
  }

  size(): number {
    return this.map.size;
  }
}

export const store = new FileStore();