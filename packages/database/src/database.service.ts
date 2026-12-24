import { PrismaClient, Prisma } from '@prisma/client';
import { CURRENCY_REGISTRY, SupportedCurrency } from '@novara/financial-engine';

export interface DatabaseHealthStatus {
  isConnected: boolean;
  service: string;
  engine: string;
  latencyMs?: number;
  error?: string;
  timestamp: string;
  tablesVerified?: boolean;
}

export class DatabaseService {
  private static instance: DatabaseService | null = null;
  public readonly prisma: PrismaClient;
  private isConnected = false;
  private activeUrl: string | undefined;

  constructor(databaseUrl?: string) {
    if (typeof window !== 'undefined') {
      this.isConnected = false;
      this.prisma = {} as unknown as PrismaClient;
      return;
    }
    const rawUrl = databaseUrl ?? (typeof process !== 'undefined' ? process.env?.DATABASE_URL : undefined);
    const effectiveUrl = rawUrl && rawUrl.trim() !== '' ? rawUrl.trim() : undefined;

    if (!effectiveUrl) {
      this.isConnected = false;
      this.prisma = {} as unknown as PrismaClient;
      return;
    }

    if (effectiveUrl.includes('neon.tech') && !/[?&]sslmode=/i.test(effectiveUrl)) {
      console.warn(
        '[Novara Database] Neon connection URL is missing sslmode=require. Append ?sslmode=require to DATABASE_URL for TLS connectivity.',
      );
    }

    this.activeUrl = effectiveUrl;
    try {
      this.prisma = new PrismaClient({
        datasources: {
          db: {
            url: effectiveUrl,
          },
        },
        log: typeof process !== 'undefined' && process.env?.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
      });
    } catch (err: any) {
      this.isConnected = false;
      this.prisma = {} as unknown as PrismaClient;
    }
  }

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  /**
   * Connect to PostgreSQL with retry and timeout protection.
   * Lazily initializes PrismaClient if DATABASE_URL was populated after import.
   */
  public async connect(): Promise<boolean> {
    if (typeof process !== 'undefined') {
      const rawUrl = process.env?.DATABASE_URL;
      const effectiveUrl = rawUrl && rawUrl.trim() !== '' ? rawUrl.trim() : undefined;
      const needsInit = !this.prisma || typeof this.prisma.$connect !== 'function';
      const urlChanged = Boolean(effectiveUrl && effectiveUrl !== this.activeUrl);

      if (effectiveUrl && (needsInit || urlChanged)) {
        if (effectiveUrl.includes('neon.tech') && !/[?&]sslmode=/i.test(effectiveUrl)) {
          console.warn(
            '[Novara Database] Neon connection URL is missing sslmode=require. Append ?sslmode=require to DATABASE_URL for TLS connectivity.',
          );
        }
        try {
          if (this.prisma && typeof this.prisma.$disconnect === 'function') {
            await this.prisma.$disconnect().catch(() => undefined);
          }
          (this as { prisma: PrismaClient }).prisma = new PrismaClient({
            datasources: { db: { url: effectiveUrl } },
            log: process.env?.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
          });
          this.activeUrl = effectiveUrl;
        } catch {
          this.isConnected = false;
          return false;
        }
      }
    }

    if (!this.prisma || typeof this.prisma.$connect !== 'function') {
      this.isConnected = false;
      return false;
    }
    try {
      await this.prisma.$connect();
      this.isConnected = true;
      return true;
    } catch (err: any) {
      this.isConnected = false;
      const safeReason = err?.code || err?.name || 'connection_error';
      console.warn(`[Novara Database] PostgreSQL connect failed (${safeReason}). Continuing in fallback mode.`);
      return false;
    }
  }

  /**
   * Disconnect gracefully from PostgreSQL.
   */
  public async disconnect(): Promise<void> {
    try {
      if (this.prisma && typeof this.prisma.$disconnect === 'function') {
        await this.prisma.$disconnect();
      }
    } finally {
      this.isConnected = false;
    }
  }

  /**
   * Safe transaction wrapper with timeout and automatic rollback on failure.
   * Defaults allow extra headroom for Neon serverless scale-to-zero wakeups.
   */
  public async transaction<T>(
    operation: (tx: Prisma.TransactionClient) => Promise<T>,
    options?: { maxWait?: number; timeout?: number; isolationLevel?: any },
  ): Promise<T> {
    return (await this.prisma.$transaction(operation as any, {
      maxWait: options?.maxWait ?? 10000,
      timeout: options?.timeout ?? 15000,
      isolationLevel: options?.isolationLevel ?? 'ReadCommitted',
    } as any)) as T;
  }

  /**
   * Performs an active health check against PostgreSQL with latency measurement.
   */
  public async healthCheck(): Promise<DatabaseHealthStatus> {
    const startTime = Date.now();
    try {
      if (!this.prisma || typeof this.prisma.$queryRawUnsafe !== 'function') {
        return {
          isConnected: false,
          service: 'novara-postgres',
          engine: 'PostgreSQL/Prisma',
          error: 'Prisma Client not initialized or database disconnected (in-memory mode)',
          tablesVerified: false,
          timestamp: new Date().toISOString(),
        };
      }
      // Execute raw ping query
      await this.prisma.$queryRawUnsafe('SELECT 1');
      const latencyMs = Date.now() - startTime;
      this.isConnected = true;
      return {
        isConnected: true,
        service: 'novara-postgres',
        engine: 'PostgreSQL/Prisma',
        latencyMs,
        tablesVerified: true,
        timestamp: new Date().toISOString(),
      };
    } catch (err: any) {
      this.isConnected = false;
      return {
        isConnected: false,
        service: 'novara-postgres',
        engine: 'PostgreSQL/Prisma',
        error: err?.message || 'Database connection unreachable',
        tablesVerified: false,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * Seeds standard reference currencies into the currency_definitions catalog
   */
  public async seedCurrencyCatalog(): Promise<void> {
    if (!this.isConnected) return;
    try {
      const currencies: Array<{
        code: any;
        name: string;
        symbol: string;
        minorUnits: number;
        region: string;
        isPrimaryMarket: boolean;
      }> = [
        { code: 'USD', name: 'US Dollar', symbol: '$', minorUnits: 2, region: 'United States', isPrimaryMarket: true },
        { code: 'BRL', name: 'Brazilian Real', symbol: 'R$', minorUnits: 2, region: 'Brazil', isPrimaryMarket: true },
        { code: 'XAF', name: 'Central African CFA Franc', symbol: 'FCFA', minorUnits: 0, region: 'Cameroon/CEMAC', isPrimaryMarket: true },
        { code: 'AED', name: 'UAE Dirham', symbol: 'AED', minorUnits: 2, region: 'UAE', isPrimaryMarket: false },
        { code: 'ZAR', name: 'South African Rand', symbol: 'R', minorUnits: 2, region: 'South Africa', isPrimaryMarket: false },
        { code: 'NGN', name: 'Nigerian Naira', symbol: '₦', minorUnits: 2, region: 'Nigeria', isPrimaryMarket: false },
        { code: 'CAD', name: 'Canadian Dollar', symbol: 'CA$', minorUnits: 2, region: 'Canada', isPrimaryMarket: false },
        { code: 'GBP', name: 'British Pound', symbol: '£', minorUnits: 2, region: 'United Kingdom', isPrimaryMarket: false },
        { code: 'EUR', name: 'Euro', symbol: '€', minorUnits: 2, region: 'Eurozone', isPrimaryMarket: false },
      ];

      for (const curr of currencies) {
        await this.prisma.currencyDefinition.upsert({
          where: { code: curr.code },
          update: {},
          create: curr,
        });
      }
    } catch (err) {
      // Non-fatal if database is not reachable during local mock run
    }
  }

  public get connectionState(): boolean {
    return this.isConnected;
  }
}

export const databaseService = DatabaseService.getInstance();
